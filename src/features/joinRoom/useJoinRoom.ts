import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";

import { joinErrorMessage } from "@/lib/joinRoomError";
import { useLanguage } from "@/providers/LanguageProvider";
import { joinRoom } from "@/services/rooms";

export function useJoinRoom() {
  const { t } = useLanguage();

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

      const roomId = await joinRoom(normalizedCode);

      router.push({
        pathname: "/room/[id]",
        params: { id: roomId },
      });
    } catch (err) {
      // Alert.alert is a no-op on web, so the error is shown in the page too.
      const message = joinErrorMessage(err, t);

      setError(message);

      Toast.show({
        type: "error",
        text1: t("error"),
        text2: message,
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const changeCode = (value: string) => {
    setCode(
      value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6),
    );
    setError("");
  };

  return { code, loading, error, changeCode, handleJoinRoom };
}
