import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { View } from "react-native";

import { useRoomClosed } from "@/lib/useRoomClosed";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { AppHeader } from "@/ui/AppHeader";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import { ResultsView } from "./ResultsView";
import { useRoundResults } from "./useRoundResults";
import { useRoundVotes } from "./useRoundVotes";
import { VoteView } from "./VoteView";

export function ResultsScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useLanguage();
  const isDesktop = useIsDesktop();
  const {
    results,
    round,
    categories,
    loading,
    error,
    loadResults,
    handleBackToRoom,
    handleFinalResults,
    isLastRound,
    roundContext,
  } = useRoundResults();

  const votes = useRoundVotes(id);
  const reloadVotes = votes.reload;

  // A pull on the results reads both of them again: the page shows the round and
  // the vote, and either can have moved on since it was drawn.
  const refreshAll = useCallback(async () => {
    await Promise.all([loadResults(), reloadVotes()]);
  }, [loadResults, reloadVotes]);

  useRoomClosed(roundContext?.roomId, "results");

  // The scores change when the vote closes, so the results are read again then.
  const closedBefore = useRef(false);

  useEffect(() => {
    if (!votes.status?.closed) {
      closedBefore.current = false;

      return;
    }

    if (!closedBefore.current) {
      closedBefore.current = true;

      void loadResults();
    }
  }, [votes.status?.closed, loadResults]);

  // The words the dictionary does not know are decided before the results are
  // shown: the round's points are not final until the vote closes.
  const showVote = Boolean(
    votes.status && !votes.status.closed && votes.status.doubtful > 0,
  );

  if (showVote && votes.status) {
    return (
      <VoteView
        letter={round?.payload?.letter ?? ""}
        roundNumber={round?.round_position ?? round?.round_number ?? 1}
        items={votes.items}
        status={votes.status}
        categories={categories}
        busyKey={votes.busyKey}
        error={votes.error}
        onRefresh={refreshAll}
        onVote={(item, value) => void votes.vote(item, value)}
        onClose={() => void votes.close()}
        onBackToRoom={handleBackToRoom}
      />
    );
  }

  if (!round && (loading || error || !votes.ready)) {
    return (
      <Screen
        edges={["top"]}
        onRefresh={refreshAll}
        bleedTop={isDesktop ? <AppHeader /> : undefined}
        pinnedTop={
          isDesktop ? undefined : <ScreenHeader title={t("roundResults")} onBack={handleBackToRoom} />
        }
      >
        <View style={{ padding: spacing.md, gap: spacing.md }}>
          {isDesktop ? <AppText variant='headlineMd'>{t("roundResults")}</AppText> : null}
          <Card style={{ gap: spacing.sm, alignItems: "center" }}>
            <AppText variant='titleMd' align='center'>
              {loading || !votes.ready ? t("loadingResults") : error || t("noResults")}
            </AppText>
            {loading || !votes.ready ? null : (
              <Button label={t("retry")} variant='secondary' onPress={() => void loadResults()} />
            )}
          </Card>
        </View>
      </Screen>
    );
  }

  return (
    <ResultsView
      letter={round?.payload?.letter ?? ""}
      roundNumber={round?.round_position ?? round?.round_number ?? 1}
      results={results}
      categories={categories}
      currentUserId={user?.id}
      error={error}
      onRetry={() => void loadResults()}
      onBackToRoom={handleBackToRoom}
      onFinalResults={handleFinalResults}
      isLastRound={isLastRound}
      onRefresh={refreshAll}
    />
  );
}
