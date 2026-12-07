import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
} from "react-native";

import { categoriesFromPayload } from "@/lib/categories";
import { colors } from "@/theme";

import { CategoryInput } from "./components/CategoryInput";
import { FinishButton } from "./components/FinishButton";
import { FinishedCard } from "./components/FinishedCard";
import { GameHeading } from "./components/GameHeading";
import { LetterCard } from "./components/LetterCard";
import { SaveBadge } from "./components/SaveBadge";
import { TimerCard } from "./components/TimerCard";
import { styles } from "./game.styles";
import { useAnswerAutosave } from "./useAnswerAutosave";
import { useBusRound } from "./useBusRound";
import { useFinishRound } from "./useFinishRound";
import { useRoundTimer } from "./useRoundTimer";

export function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { round, answers, setAnswers, answersRef, loading, endMode, loadRound } =
    useBusRound(id);

  const { saveStatus, saveQueue, saveAnswers, handleChange, clearAutoSave } =
    useAnswerAutosave(id, answersRef, setAnswers);

  const isFinished = Boolean(round?.ended_at);

  const { finishing, handleFinish } = useFinishRound({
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

  const resultsNavigated = useRef(false);

  useEffect(() => {
    if (!isFinished || resultsNavigated.current) return;

    resultsNavigated.current = true;

    router.replace({
      pathname: "/results/[id]",
      params: { id },
    });
  }, [isFinished, id]);

  if (loading || !round) {
    return (
      <View style={styles.center}>
        {loading && <ActivityIndicator size='large' color={colors.primary} />}
        <Text style={styles.muted}>
          {loading ? "جاري تحميل الجولة..." : "تعذر العثور على الجولة"}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <GameHeading />

      <LetterCard
        letter={round.payload.letter}
        roundNumber={round.round_position ?? round.round_number}
      />

      {!isFinished && <SaveBadge status={saveStatus} />}

      {endMode !== "bus" && (
        <TimerCard
          remaining={remaining}
          isFinished={isFinished}
          endMode={endMode}
        />
      )}

      <Text style={styles.sectionTitle}>اكتب إجاباتك</Text>

      {categoriesFromPayload(round.payload?.categories).map((category) => (
        <CategoryInput
          key={category.id}
          label={category.label}
          value={answers[category.id]}
          letter={round.payload.letter}
          editable={!isFinished}
          onChange={(value) => handleChange(category.id, value)}
        />
      ))}

      {!isFinished ? (
        endMode !== "timer" && (
          <FinishButton finishing={finishing} onPress={handleFinish} />
        )
      ) : (
        <FinishedCard />
      )}
    </ScrollView>
  );
}
