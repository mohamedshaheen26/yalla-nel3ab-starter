import Constants from "expo-constants";
import { Platform, Share } from "react-native";

type FatalHandler = (error: Error) => void;

let handler: FatalHandler | null = null;
let lastFatal: Error | null = null;
let installed = false;

// A tab that was open when a new build went out is still holding the old bundle,
// and the route chunks that bundle asks for are gone from the server. The loader
// gets the site's HTML back instead of JavaScript, nothing registers, and the
// runtime reports "Requiring unknown module". No retry inside that page can fix
// it - only fetching the current build can - so the page is reloaded once.
const STALE_BUNDLE = /Requiring unknown module|ChunkLoadError|Loading chunk \d+ failed/i;

export function isStaleBundle(error: unknown) {
  return error instanceof Error && STALE_BUNDLE.test(error.message);
}

// One reload a minute, so a build that is genuinely broken on the server cannot
// trap the player in a reload loop.
const RELOAD_KEY = "el3abha:stale-bundle-reload";

export function reloadIntoCurrentBuild() {
  if (Platform.OS !== "web" || typeof window === "undefined") return false;

  try {
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) ?? "0");

    if (Date.now() - last < 60_000) return false;

    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();

    return true;
  } catch {
    return false;
  }
}

// Which build the player is on. A report without this is hard to place: two
// APKs can differ by a whole merge and look the same on the phone.
export function buildInfo() {
  const version = Constants.expoConfig?.version ?? "?";
  const native =
    Platform.OS === "android"
      ? `Android ${String(Platform.Version)}`
      : `${Platform.OS} ${String(Platform.Version)}`;

  return `app ${version} · ${native}`;
}

// The text the player can send us. Everything that identifies the build is here
// too, because a report without it is hard to place.
export function describeError(error: unknown) {
  const asError =
    error instanceof Error ? error : new Error(typeof error === "string" ? error : String(error));

  return [
    buildInfo(),
    "",
    asError.name + ": " + asError.message,
    "",
    asError.stack ?? "(no stack)",
  ].join("\n");
}

// In a release build React Native hands an uncaught JavaScript error to RCTFatal,
// which closes the app. That is why a bug that would only paint a red box in
// development takes the player out of a round on his phone. This keeps the error
// instead: it is held for the screen that shows it, and the app stays open.
export function installCrashGuard() {
  if (installed) return;

  const errorUtils = (
    globalThis as {
      ErrorUtils?: {
        getGlobalHandler: () => (error: Error, isFatal?: boolean) => void;
        setGlobalHandler: (next: (error: Error, isFatal?: boolean) => void) => void;
      };
    }
  ).ErrorUtils;

  if (!errorUtils) return;

  const previous = errorUtils.getGlobalHandler();

  errorUtils.setGlobalHandler((error, isFatal) => {
    lastFatal = error instanceof Error ? error : new Error(String(error));

    // In development the red box is more useful than our screen, so it stays.
    if (__DEV__) {
      previous(error, isFatal);
      return;
    }

    // A deploy, not a bug: this page cannot load the rest of itself.
    if (isStaleBundle(lastFatal) && reloadIntoCurrentBuild()) return;

    handler?.(lastFatal);
  });

  installed = true;
}

// A screen asks to be told about the next fatal error, and hears about one that
// already happened before it mounted.
export function subscribeFatalError(next: FatalHandler) {
  handler = next;

  if (lastFatal) next(lastFatal);

  return () => {
    if (handler === next) handler = null;
  };
}

export function clearFatalError() {
  lastFatal = null;
}

export async function shareError(error: Error) {
  try {
    await Share.share({ message: describeError(error) });
  } catch {
    // The share sheet can be dismissed; the message stays on screen either way.
  }
}
