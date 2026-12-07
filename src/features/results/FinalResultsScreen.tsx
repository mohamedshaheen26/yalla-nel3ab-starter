import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { useRoomClosed } from "@/lib/useRoomClosed";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { closeRoom } from "@/services/rooms";
import {
  getSessionResults,
  type FinalPlayer,
  type FinalRound,
} from "@/services/sessionResults";
import { spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import { FinalResultsView } from "./FinalResultsView";

export function FinalResultsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const { toggleScheme } = useTheme();

  const [rounds, setRounds] = useState<FinalRound[]>([]);
  const [players, setPlayers] = useState<FinalPlayer[]>([]);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [hostId, setHostId] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await getSessionResults(id);

      setRounds(result.rounds);
      setPlayers(result.players);
      setRoomId(result.roomId);
      setHostId(result.hostId);
      setError("");
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : t("tryAgain"),
      );
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const isHost = Boolean(hostId && user?.id && hostId === user.id);

  useRoomClosed(roomId, "final-results");

  const handleCloseRoom = useCallback(async () => {
    if (!roomId || closing) return;

    setClosing(true);

    try {
      await closeRoom(roomId);
      router.replace("/(tabs)");
    } catch (err) {
      setError(t("tryAgain"));
      setClosing(false);
      console.warn("Could not close the room:", err);
    }
  }, [roomId, closing, t]);

  const goRoom = () => {
    if (roomId) {
      router.replace({ pathname: "/room/[id]", params: { id: roomId } });
      return;
    }

    router.replace("/");
  };

  if (loading) {
    return (
      <Screen edges={["top"]}>
        <ScreenHeader title={t("finalResults")} onBack={goRoom} />
        <View style={{ padding: spacing.md }}>
          <Card style={{ alignItems: "center" }}>
            <AppText variant='titleMd'>{t("loadingResults")}</AppText>
          </Card>
        </View>
      </Screen>
    );
  }

  return (
    <FinalResultsView
      rounds={rounds}
      players={players}
      currentUserId={user?.id}
      error={error}
      onRetry={() => void load()}
      onBackToRoom={goRoom}
      onCloseRoom={() => void handleCloseRoom()}
      closing={closing}
      isHost={isHost}
      onToggleLanguage={toggleLanguage}
      onToggleTheme={toggleScheme}
    />
  );
}
