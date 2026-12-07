import { View } from "react-native";

import type { FinalPlayer, FinalRound } from "@/services/sessionResults";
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

import { ResultPodium } from "./components/ResultPodium";

export type FinalResultsViewProps = {
  rounds: FinalRound[];
  players: FinalPlayer[];
  currentUserId?: string;
  error?: string;
  onRetry: () => void;
  onBackToRoom: () => void;
  onNewMatch: () => void;
};

export function FinalResultsView({
  rounds,
  players,
  currentUserId,
  error,
  onRetry,
  onBackToRoom,
  onNewMatch,
}: FinalResultsViewProps) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  const champion = players[0];
  const podium = players.slice(0, 3).map((player) => ({
    userId: player.userId,
    name: player.name,
    score: player.total,
  }));

  return (
    <Screen scroll edges={["top"]}>
      <ScreenHeader
        title={t("finalResults")}
        subtitle={t("matchEnded")}
        onBack={onBackToRoom}
      />

      <View style={{ padding: spacing.md, gap: spacing.lg }}>
        <Card raised style={{ gap: spacing.sm, alignItems: "center" }}>
          <Icon name='emoji-events' size={28} tone='accent' />
          <AppText variant='labelMd' tone='muted'>
            {t("champion")}
          </AppText>
          <AppText variant='headline' align='center'>
            {champion?.name ?? t("noResults")}
          </AppText>
          <Badge label={`${champion?.total ?? 0} ${t("points")}`} tone='success' />
          <AppText variant='bodyMd' tone='muted' align='center'>
            {t("totalOfRoundsHint")}
          </AppText>
        </Card>

        {podium.length > 0 ? (
          <Card style={{ gap: spacing.md }}>
            <ResultPodium entries={podium} />
          </Card>
        ) : null}

        <Section title={t("totalOfRounds")}>
          <Card padded={false} style={{ overflow: "hidden" }}>
            <View
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
                backgroundColor: colors.container,
                gap: spacing.xs,
              }}
            >
              <AppText variant='labelSm' tone='muted' style={{ flex: 1 }}>
                {t("player")}
              </AppText>
              {rounds.map((round) => (
                <AppText
                  key={round.id}
                  variant='labelSm'
                  tone='muted'
                  align='center'
                  style={{ width: 34 }}
                >
                  {t("roundShort", { number: round.number })}
                </AppText>
              ))}
              <AppText variant='labelSm' tone='muted' align='center' style={{ width: 46 }}>
                {t("total")}
              </AppText>
            </View>

            {players.map((player, index) => (
              <View
                key={player.userId}
                style={{
                  flexDirection: "row-reverse",
                  alignItems: "center",
                  gap: spacing.xs,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: colors.outlineVariant,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    gap: spacing.xs,
                  }}
                >
                  <Avatar size={26} />
                  <AppText variant='labelMd' numberOfLines={1} style={{ flexShrink: 1 }}>
                    {player.name}
                    {player.userId === currentUserId ? ` ${t("you")}` : ""}
                  </AppText>
                </View>

                {rounds.map((round) => (
                  <AppText
                    key={round.id}
                    variant='monoMd'
                    align='center'
                    tone='muted'
                    style={{ width: 34 }}
                  >
                    {player.perRound[round.id] ?? 0}
                  </AppText>
                ))}

                <View
                  style={{
                    width: 46,
                    alignItems: "center",
                    paddingVertical: 2,
                    borderRadius: radius.sm,
                    backgroundColor: colors.container,
                  }}
                >
                  <AppText variant='monoMd' align='center' tone='accent'>
                    {player.total}
                  </AppText>
                </View>
              </View>
            ))}
          </Card>
        </Section>

        <InlineError message={error} />

        <View style={{ gap: spacing.sm }}>
          <AppText variant='titleMd' align='center'>
            {t("replayHint")}
          </AppText>
          <Button label={t("playNewMatch")} icon='refresh' onPress={onNewMatch} />
          <Button label={t("backToRoom")} variant='secondary' icon='meeting-room' onPress={onBackToRoom} />
          {error ? <Button label={t("retry")} variant='ghost' onPress={onRetry} /> : null}
        </View>
      </View>
    </Screen>
  );
}
