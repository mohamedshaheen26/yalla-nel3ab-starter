import { View } from "react-native";

import { computeRanks, rankLabel, roundHasWinner } from "@/lib/results";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen, Section } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";
import type { BusPlayerResult, RoomCategory } from "@/types/bus";

import { ResultPodium } from "./components/ResultPodium";

export type ResultsViewProps = {
  letter: string;
  roundNumber: number;
  results: BusPlayerResult[];
  categories: RoomCategory[];
  currentUserId?: string;
  error?: string;
  onRetry: () => void;
  onBackToRoom: () => void;
  onFinalResults: () => void;
};

export function ResultsView({
  letter,
  roundNumber,
  results,
  categories,
  currentUserId,
  error,
  onRetry,
  onBackToRoom,
  onFinalResults,
}: ResultsViewProps) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  const ranks = computeRanks(results.map((player) => player.score));
  const hasWinner = roundHasWinner(results[0]?.score ?? 0);

  const podium = hasWinner
    ? results.slice(0, 3).map((player) => ({
        userId: player.userId,
        name: player.displayName,
        score: player.score,
      }))
    : [];

  return (
    <Screen scroll edges={["top"]}>
      <ScreenHeader
        title={t("roundResults")}
        subtitle={t("roundEnded", { number: roundNumber })}
        onBack={onBackToRoom}
        actions={<Badge label={letter} tone='primary' />}
      />

      <View style={{ padding: spacing.md, gap: spacing.lg }}>
        {podium.length > 0 ? (
          <Card raised style={{ gap: spacing.md }}>
            <ResultPodium entries={podium} />
          </Card>
        ) : (
          <Card style={{ gap: spacing.xs, alignItems: "center" }}>
            <Icon name='sentiment-neutral' size={28} tone='muted' />
            <AppText variant='titleMd' align='center'>
              {t("noResults")}
            </AppText>
            <AppText variant='bodyMd' tone='muted' align='center'>
              {t("noResultsHint")}
            </AppText>
          </Card>
        )}

        <Section title={t("roundAnswers", { letter })}>
          {results.map((player, index) => (
            <Card key={player.userId} style={{ gap: spacing.sm }}>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}>
                <Avatar size={40} />
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant='titleMd' numberOfLines={1}>
                    {player.displayName}
                    {player.userId === currentUserId ? ` ${t("you")}` : ""}
                  </AppText>
                  <AppText variant='labelSm' tone='muted'>
                    {rankLabel(ranks[index], player.score)}
                  </AppText>
                </View>
                <Badge
                  label={`${player.score} ${t("points")}`}
                  tone={player.score > 0 ? "success" : "muted"}
                />
              </View>

              <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.xs }}>
                {categories.map((category) => {
                  const value = (player.answers[category.id] ?? "").trim();

                  return (
                    <View
                      key={category.id}
                      style={{
                        flexDirection: "row-reverse",
                        alignItems: "center",
                        gap: spacing.xs,
                        paddingHorizontal: spacing.sm,
                        paddingVertical: 4,
                        borderRadius: radius.full,
                        backgroundColor: value ? colors.container : colors.containerLow,
                        borderWidth: 1,
                        borderColor: value ? colors.secondary : colors.outlineVariant,
                      }}
                    >
                      <AppText variant='labelSm' tone='muted'>
                        {category.label}
                      </AppText>
                      <AppText
                        variant='labelMd'
                        style={{ color: value ? colors.onSurface : colors.onSurfaceVariant }}
                      >
                        {value || t("notWritten")}
                      </AppText>
                    </View>
                  );
                })}
              </View>
            </Card>
          ))}
        </Section>

        <InlineError message={error} />

        <View style={{ gap: spacing.sm }}>
          <AppText variant='titleMd' align='center'>
            {t("readyForNextRound")}
          </AppText>
          <Button label={t("backToRoom")} icon='meeting-room' onPress={onBackToRoom} />
          <Button
            label={t("showFinalResults")}
            variant='secondary'
            icon='leaderboard'
            onPress={onFinalResults}
          />
        </View>
      </View>
    </Screen>
  );
}
