import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Platform } from "react-native";

// Keeps a player in a room until he says he means to go. Every way off the
// screen is caught here: the tab bar and the room's own way back call
// requestLeave, the Android back button is taken over, the browser's own back is
// caught with a duplicate history entry, and closing the tab asks first. Nothing
// leaves until the dialog's yes runs onLeave, which is the real leave.
export function useLeaveGuard({
  enabled,
  onLeave,
}: {
  enabled: boolean;
  // The real leave: it removes the player from the room and touches nothing
  // else. Navigation belongs to the guard, after this resolves.
  onLeave: () => Promise<unknown> | unknown;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const destinationRef = useRef("/");
  // What the player meant to do besides leaving, such as signing out. It runs
  // after the leave and before the move, so the order stays the one he asked
  // for even though the dialog came in between.
  const afterRef = useRef<(() => void | Promise<void>) | null>(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const requestLeave = useCallback(
    (destination = "/", after?: () => void | Promise<void>) => {
      if (!enabledRef.current) return false;

      destinationRef.current = destination;
      afterRef.current = after ?? null;
      setAsking(true);

      return true;
    },
    [],
  );

  // A cancelled question forgets where the player was headed, so the next one
  // starts from the plain way out again.
  const cancel = useCallback(() => {
    destinationRef.current = "/";
    afterRef.current = null;
    setAsking(false);
  }, []);

  const confirm = useCallback(async () => {
    setBusy(true);

    try {
      await onLeave();

      const after = afterRef.current;
      afterRef.current = null;
      if (after) await after();

      setAsking(false);
      router.replace(destinationRef.current);
    } catch (err) {
      // The room's own error line carries the reason; the player stays where he
      // is rather than being sent out with the leave half done.
      setAsking(false);
      console.warn("Could not leave the room:", err);
    } finally {
      setBusy(false);
    }
  }, [onLeave]);

  // Android's own back button.
  useEffect(() => {
    if (!enabled) return;

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      destinationRef.current = "/";
      setAsking(true);
      return true;
    });

    return () => subscription.remove();
  }, [enabled]);

  // The browser: closing or reloading the tab asks, and the back button lands on
  // a duplicate entry first, so it can be caught here instead of leaving.
  useEffect(() => {
    if (!enabled || Platform.OS !== "web" || typeof window === "undefined") return;

    const beforeUnload = (event: { preventDefault: () => void; returnValue: string }) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", beforeUnload);
    window.history.pushState({ leaveGuard: true }, "");

    const onPopState = () => {
      window.history.pushState({ leaveGuard: true }, "");
      destinationRef.current = "/";
      setAsking(true);
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("popstate", onPopState);
    };
  }, [enabled]);

  return { asking, busy, requestLeave, cancel, confirm };
}
