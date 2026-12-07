import { useCallback, useRef } from "react";
import Toast from "react-native-toast-message";

import type { Room, RoomPlayer } from "@/types/room";

// Turns the difference between two room snapshots into the "player joined",
// "player left" and "new host" toasts.
export function useRoomEvents() {
  const previousPlayersRef = useRef<RoomPlayer[] | null>(null);
  const previousHostIdRef = useRef<string | null>(null);
  const roomInitializedRef = useRef(false);

  const syncPlayers = useCallback((room: Room, players: RoomPlayer[]) => {
    if (!roomInitializedRef.current) {
      previousPlayersRef.current = players;
      previousHostIdRef.current = room.host_id;
      roomInitializedRef.current = true;
      return;
    }

    const previousPlayers = previousPlayersRef.current ?? [];

    const newPlayers = players.filter(
      (player) =>
        !previousPlayers.some(
          (previous) => previous.user_id === player.user_id,
        ),
    );

    const leftPlayers = previousPlayers.filter(
      (previous) =>
        !players.some((player) => player.user_id === previous.user_id),
    );

    const hostChanged = previousHostIdRef.current !== room.host_id;

    if (hostChanged) {
      const newHost = players.find(
        (player) => player.user_id === room.host_id,
      );

      Toast.show({
        type: "info",
        text1: "مضيف جديد",
        text2: `${newHost?.display_name ?? "أحد اللاعبين"} أصبح مضيف الغرفة`,
      });
    } else if (newPlayers.length > 0) {
      Toast.show({
        type: "success",
        text1: "لاعب جديد",
        text2: `${newPlayers[0].display_name} انضم إلى الغرفة`,
      });
    } else if (leftPlayers.length > 0) {
      Toast.show({
        type: "info",
        text1: "غادر لاعب الغرفة",
        text2: `${leftPlayers[0].display_name} غادر الغرفة`,
      });
    }

    previousPlayersRef.current = players;
    previousHostIdRef.current = room.host_id;
  }, []);

  return { syncPlayers };
}
