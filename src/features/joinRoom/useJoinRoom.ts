import { router } from "expo-router";
import { useCallback, useState } from "react";

import { joinErrorMessage } from "@/lib/joinRoomError";
import { normalizeRoomCode } from "@/lib/roomCode";
import { useLanguage } from "@/providers/LanguageProvider";
import { joinRoom } from "@/services/rooms";

export function useJoinRoom() {
  const { t } = useLanguage();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoinRoom = async () => {
    // A code handed out before the dash was dropped still has it, so the dash is
    // stripped here too, not only as the field is typed.
    const normalizedCode = normalizeRoomCode(code);

    if (normalizedCode.length !== 6) {
      setError(t("invalidRoomCode"));
      return;
    }

    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const roomId = await joinRoom(normalizedCode);

      router.push({
        pathname: "/room/[id]",
        params: { id: roomId },
      });
    } catch (err) {
      // Alert.alert is a no-op on web, so the failure is shown in the page. It
      // stays on this screen only: a toast outlives the navigation and hangs
      // over the lobby and the round.
      setError(joinErrorMessage(err, t));
    } finally {
      setLoading(false);
    }
  };

  const clearError = useCallback(() => setError(""), []);

  const changeCode = (value: string) => {
    setCode(normalizeRoomCode(value));
    setError("");
  };

  return { code, loading, error, changeCode, clearError, handleJoinRoom };
}
