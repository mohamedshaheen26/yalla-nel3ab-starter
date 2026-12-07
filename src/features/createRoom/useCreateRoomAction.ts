import { router } from "expo-router";

import { useAuth } from "@/providers/AuthProvider";

// Opening the room builder is the first thing a visitor does that needs an
// account, so the guest one is made here. A browser that only looks at the home
// page never gets that far, and leaves nothing behind.
export function useCreateRoomAction() {
  const { signInAsGuest } = useAuth();

  return async function startRoom() {
    try {
      await signInAsGuest();
    } catch {
      // The room screen says what is wrong when it tries to create the room;
      // there is nothing to report from the bar.
    }

    router.push("/create-room");
  };
}
