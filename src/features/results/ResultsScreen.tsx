import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { computeRanks, roundHasWinner } from "@/lib/results";
import { colors } from "@/theme";

import { BackToRoomButton } from "./components/BackToRoomButton";
import { EmptyResults } from "./components/EmptyResults";
import { PlayerResultCard } from "./components/PlayerResultCard";
import { Podium } from "./components/Podium";
import { ResultsHeader } from "./components/ResultsHeader";
import { SummaryCard } from "./components/SummaryCard";
import { WinnerBanner } from "./components/WinnerBanner";
import { styles } from "./results.styles";
import { useRoundResults } from "./useRoundResults";

export function ResultsScreen() {
  const {
    results,
    categories,
    loading,
    error,
    loadResults,
    handleBackToRoom,
  } = useRoundResults();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size='large' color={colors.primary} />
        <Text style={styles.muted}>جاري تحميل النتائج...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>

        <Pressable style={styles.primaryButton} onPress={loadResults}>
          <Text style={styles.actionButtonText}>إعادة المحاولة</Text>
        </Pressable>
      </View>
    );
  }

  // Equal scores share a rank (1, 1, 3 ...) so a tie is not reported as a win.
  const ranks = computeRanks(results.map((player) => player.score));

  const topScore = results[0]?.score ?? 0;

  // A player who wrote nothing must never win, so a round where nobody scored
  // has no winner at all.
  const hasWinner = roundHasWinner(topScore);

  const winners = hasWinner
    ? results.filter((player) => player.score === topScore)
    : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ResultsHeader />

      {results.length > 0 && (
        <>
          <SummaryCard playerCount={results.length} />

          {hasWinner && <Podium results={results} ranks={ranks} />}

          <WinnerBanner
            results={results}
            winners={winners}
            topScore={topScore}
            hasWinner={hasWinner}
          />
        </>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>ترتيب اللاعبين</Text>

        <Text style={styles.playerCount}>{results.length} لاعبين</Text>
      </View>

      {results.map((player, index) => (
        <PlayerResultCard
          key={player.userId}
          player={player}
          rank={ranks[index]}
          categories={categories}
        />
      ))}

      {results.length === 0 && <EmptyResults />}

      <BackToRoomButton onPress={handleBackToRoom} />
    </ScrollView>
  );
}
