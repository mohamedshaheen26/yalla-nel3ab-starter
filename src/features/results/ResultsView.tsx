import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { computeRanks, rankLabel, roundHasWinner } from "@/lib/results";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { withYouTag } from "@/lib/youTag";
import { useTheme } from "@/theme/ThemeProvider";
import { AppHeader } from "@/ui/AppHeader";
import { AppText } from "@/ui/AppText";
import { BottomBarView, useBottomTabs } from "@/ui/BottomBar";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";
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
  isHost?: boolean;
  isLastRound?: boolean;
  starting?: boolean;
  onRetry: () => void;
  onBackToRoom: () => void;
  onFinalResults: () => void;
  onStartNextRound?: () => void;
};

export function ResultsView({
  letter,
  roundNumber,
  results,
  categories,
  currentUserId,
  error,
  isHost,
  isLastRound,
  starting,
  onBackToRoom,
  onFinalResults,
  onStartNextRound,
}: ResultsViewProps) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  // The phone keeps the tab bar on the results too, with the games tab lit.
  const tabs = useBottomTabs();
  const goTab = (key: string) => {
    if (key === "index") router.navigate("/");
    else if (key === "games") router.navigate("/games");
    else router.navigate("/profile");
  };

  const ranks = computeRanks(results.map((player) => player.score));
  const hasWinner = roundHasWinner(results[0]?.score ?? 0);

  const podium = hasWinner
    ? results.slice(0, 3).map((player) => ({
        userId: player.userId,
        name: withYouTag(player.displayName, player.userId === currentUserId, t("you")),
        score: player.score,
      }))
    : [];

  // The answers card shows one player at a time, picked from the tabs.
  const [selectedId, setSelectedId] = useState<string | undefined>(currentUserId);
  const selected =
    results.find((player) => player.userId === selectedId) ?? results[0] ?? undefined;

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll edges={["top"]} bleedTop={isDesktop ? <AppHeader /> : undefined}>
        {isDesktop ? null : (
          <ScreenHeader
        title={t("roundResults")}
        onBack={onBackToRoom}
        actions={<Badge label={t("roundNumber", { number: roundNumber })} tone='success' />}
          />
        )}

      <View style={{ padding: spacing.md, gap: spacing.md }}>
        {isDesktop ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <AppText variant='headlineMd'>{t("roundResults")}</AppText>
            <Badge label={t("roundNumber", { number: roundNumber })} tone='success' />
          </View>
        ) : null}
        {podium.length > 0 ? (
          <ResultPodium entries={podium} />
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

        <View
          style={
            isDesktop
              ? { flexDirection: "row", alignItems: "flex-start", gap: spacing.md }
              : { gap: spacing.md }
          }
        >
        <Card style={{ gap: spacing.md, flex: isDesktop ? 1.4 : undefined }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <AppText variant='titleMd'>{t("roundAnswers", { letter })}</AppText>
            <Badge label={`${selected?.score ?? 0}+`} tone='muted' />
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
            {results.map((player) => {
              const active = player.userId === selected?.userId;

              return (
                <Pressable
                  key={player.userId}
                  accessibilityRole='button'
                  onPress={() => setSelectedId(player.userId)}
                  style={{
                    paddingHorizontal: spacing.md,
                    paddingVertical: 6,
                    borderRadius: radius.full,
                    backgroundColor: active ? colors.primary : colors.containerLow,
                  }}
                >
                  <AppText
                    variant='labelMd'
                    style={{ color: active ? colors.onPrimary : colors.onSurfaceVariant }}
                  >
                    {withYouTag(player.displayName, player.userId === currentUserId, t("you"))}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <View
            style={
              isDesktop
                ? { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }
                : { gap: spacing.xs }
            }
          >
            {categories.map((category) => {
              const value = (selected?.answers[category.id] ?? "").trim();
              const points = selected?.categoryScores[category.id] ?? 0;

              return (
                <View
                  key={category.id}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: spacing.sm,
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: colors.outlineVariant,
                    ...(isDesktop ? { width: "49%" } : null),
                  }}
                >
                  <AppText variant='labelMd' numberOfLines={1} style={{ flex: 1 }}>
                    {category.label}: {value || t("notWritten")}
                  </AppText>

                  <PointsChip points={points} />
                </View>
              );
            })}
          </View>
        </Card>

        <View style={{ gap: spacing.sm, flex: isDesktop ? 0.7 : undefined }}>
          {isDesktop ? (
            <Card style={{ gap: 2 }}>
              <AppText variant='titleMd'>{t("readyForNextRound")}</AppText>
            </Card>
          ) : null}

          {isHost && !isLastRound && onStartNextRound ? (
            <Button
              label={t("startNextRound", { number: roundNumber + 1 })}
              icon='play-arrow'
              loading={starting}
              disabled={starting}
              onPress={onStartNextRound}
            />
          ) : null}

          <Button
            label={t("showFinalResults")}
            variant={isHost && !isLastRound ? "secondary" : "primary"}
            icon='leaderboard'
            onPress={onFinalResults}
          />

          <Pressable
            accessibilityRole='button'
            onPress={onBackToRoom}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs, paddingVertical: spacing.sm }}
          >
            <Icon name='meeting-room' size={16} tone='muted' />
            <AppText variant='labelMd' tone='muted'>
              {t("backToRoom")}
            </AppText>
          </Pressable>
        </View>
        </View>

        <InlineError message={error} />
      </View>
      </Screen>
      {isDesktop ? null : <BottomBarView tabs={tabs} activeKey='games' onPress={goTab} />}
    </View>
  );
}

// The points a single answer earned: +10 on its own, +5 when someone else wrote
// the same thing, 0 when it is wrong or empty.
function PointsChip({ points }: { points: number }) {
  const { colors } = useTheme();

  const background = points >= 10 ? colors.successContainer : points > 0 ? colors.warningContainer : colors.containerLow;
  const color = points >= 10 ? colors.onSuccessContainer : points > 0 ? colors.onWarningContainer : colors.onSurfaceVariant;

  return (
    <View
      style={{
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: radius.full,
        backgroundColor: background,
      }}
    >
      <AppText variant='monoMd' align='center' style={{ color }}>
        {points}+
      </AppText>
    </View>
  );
}
