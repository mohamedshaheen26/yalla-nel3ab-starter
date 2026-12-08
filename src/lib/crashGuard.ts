import Constants from "expo-constants";
import { Platform, Share } from "react-native";

type FatalHandler = (error: Error) => void;

let handler: FatalHandler | null = null;
let lastFatal: Error | null = null;
let installed = false;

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
