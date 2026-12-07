import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import { View } from "react-native";

import { categoriesFromPayload } from "@/lib/categories";
import { useRoomClosed } from "@/lib/useRoomClosed";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import { GameView } from "./GameView";
import { useAnswerAutosave } from "./useAnswerAutosave";
import { useBusRound } from "./useBusRound";
import { useFinishRound } from "./useFinishRound";
import { useFriendsProgress } from "./useFriendsProgress";
import { useRoundTimer } from "./useRoundTimer";

export function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const { toggleScheme } = useTheme();

  const {
    round,
    answers,
    setAnswers,
    answersRef,
    loading,
    error: roundError,
    endMode,
    loadRound,
  } = useBusRound(id);

  const { saveStatus, saveQueue, saveAnswers, handleChange, clearAutoSave } =
    useAnswerAutosave(id, answersRef, setAnswers);

  const isFinished = Boolean(round?.ended_at);

  const { finishing, error: finishError, handleFinish } = useFinishRound({
    id,
    isFinished,
    answersRef,
    saveQueue,
    saveAnswers,
    clearAutoSave,
    loadRound,
  });

  const remaining = useRoundTimer({
    round,
    isFinished,
    endMode,
    onExpire: handleFinish,
  });

  const { friends, roomId } = useFriendsProgress(id, user?.id);

  useRoomClosed(roomId, "game");

  const resultsNavigated = useRef(false);

  useEffect(() => {
    if (!isFinished || resultsNavigated.current) return;

    resultsNavigated.current = true;

    router.replace({
      pathname: "/results/[id]",
      params: { id },
    });
  }, [isFinished, id]);

  const exit = () => {
    if (roomId) {
      router.replace({ pathname: "/room/[id]", params: { id: roomId } });
      return;
    }

    router.replace("/");
  };

  if (!round) {
    return (
      <Screen edges={["top"]}>
        <ScreenHeader title={t("busComplete")} onBack={exit} />
        <View style={{ padding: spacing.md, gap: spacing.md }}>
          <Card style={{ gap: spacing.sm, alignItems: "center" }}>
            <AppText variant='titleMd' align='center'>
              {loading ? t("loadingRound") : roundError || t("roundMissing")}
            </AppText>
            {loading ? null : (
              <Button label={t("retry")} variant='secondary' onPress={() => void loadRound()} />
            )}
          </Card>
        </View>
      </Screen>
    );
  }

  const categories = categoriesFromPayload(round.payload.categories);
  const filled = categories.filter(
    (category) => (answers[category.id] ?? "").trim().length > 0,
  ).length;

  return (
    <GameView
      letter={round.payload.letter}
      roundNumber={round.round_position ?? round.round_number}
      remaining={remaining}
      endMode={endMode}
      categories={categories}
      answers={answers}
      filled={filled}
      total={categories.length}
      saveStatus={saveStatus}
      finishing={finishing}
      error={finishError}
      isFinished={isFinished}
      languageLabel={language === "ar" ? "EN" : "ع"}
      friends={friends}
      onToggleLanguage={toggleLanguage}
      onToggleTheme={toggleScheme}
      onChange={handleChange}
      onExit={exit}
      onBus={handleFinish}
      onShowResults={() =>
        router.replace({ pathname: "/results/[id]", params: { id } })
      }
    />
  );
}
