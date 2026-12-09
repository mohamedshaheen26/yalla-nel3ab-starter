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

export function ResultsScreen() {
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

  useRoomClosed(roundContext?.roomId, "results");

  if (!round && (loading || error)) {
    return (
      <Screen
        edges={["top"]}
        bleedTop={isDesktop ? <AppHeader /> : undefined}
        pinnedTop={
          isDesktop ? undefined : <ScreenHeader title={t("roundResults")} onBack={handleBackToRoom} />
        }
      >
        <View style={{ padding: spacing.md, gap: spacing.md }}>
          {isDesktop ? <AppText variant='headlineMd'>{t("roundResults")}</AppText> : null}
          <Card style={{ gap: spacing.sm, alignItems: "center" }}>
            <AppText variant='titleMd' align='center'>
              {loading ? t("loadingResults") : error || t("noResults")}
            </AppText>
            {loading ? null : (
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
    />
  );
}
