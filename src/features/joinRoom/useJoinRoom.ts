import { router } from "expo-router";
import { useCallback, useState } from "react";

import { joinErrorMessage } from "@/lib/joinRoomError";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { joinRoom } from "@/services/rooms";

export function useJoinRoom() {
  const { t } = useLanguage();
  const { signInAsGuest } = useAuth();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoinRoom = async () => {
    const normalizedCode = code.trim().toUpperCase();

    if (normalizedCode.length !== 6) {
      setError(t("invalidRoomCode"));
      return;
    }

    if (loading) return;

    try {
      setLoading(true);
      setError("");

      // Joining is the first thing a visitor does that needs an account, so the
      // guest one is made here rather than when the page opens.
      await signInAsGuest();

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
    setCode(
      value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6),
    );
    setError("");
  };

  return { code, loading, error, changeCode, clearError, handleJoinRoom };
}
