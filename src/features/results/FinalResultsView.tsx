import { router } from "expo-router";
import { View } from "react-native";

import type { FinalPlayer, FinalRound } from "@/services/sessionResults";
import { withYouTag } from "@/lib/youTag";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppHeader } from "@/ui/AppHeader";
import { AppText } from "@/ui/AppText";
import { BottomBarView, useBottomTabs } from "@/ui/BottomBar";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import { ResultPodium } from "./components/ResultPodium";

export type FinalResultsViewProps = {
  rounds: FinalRound[];
  players: FinalPlayer[];
  currentUserId?: string;
  error?: string;
  onRetry: () => void;
  onBackToRoom: () => void;
  onCloseRoom: () => void;
  closing?: boolean;
  isHost?: boolean;
};

export function FinalResultsView({
  rounds,
  players,
  currentUserId,
  error,
  onRetry,
  onBackToRoom,
  onCloseRoom,
  closing,
  isHost,
}: FinalResultsViewProps) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  // The phone keeps the tab bar on the results too, with the games tab lit.
  const tabs = useBottomTabs();
  const goTab = (key: string) => {
    if (key === "index") router.navigate("/");
    else if (key === "games") router.navigate("/games");
    else router.navigate("/profile");
  };

  const podium = players.slice(0, 3).map((player) => ({
    userId: player.userId,
    name: withYouTag(player.name, player.userId === currentUserId, t("you")),
    score: player.total,
  }));

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll edges={["top"]} bleedTop={isDesktop ? <AppHeader /> : undefined}>
        {isDesktop ? null : (
          <ScreenHeader
        title={t("finalResults")}
        onBack={onBackToRoom}
        actions={<Badge label={`${rounds.length}/${rounds.length}`} tone='muted' />}
          />
        )}

      <View style={{ padding: spacing.md, gap: spacing.md }}>
        {isDesktop ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <AppText variant='headlineMd'>{t("finalResults")}</AppText>
            <Badge label={`${rounds.length}/${rounds.length}`} tone='muted' />
          </View>
        ) : null}
        {podium.length > 0 ? <ResultPodium entries={podium} firstLabel={t("championShort")} /> : null}

        <InlineError message={error} />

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
            <AppText variant='titleMd'>{t("totalOfRounds", { count: rounds.length })}</AppText>
            <Badge label={t("total")} tone='muted' />
          </View>

          {isDesktop ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.xs,
                paddingHorizontal: spacing.sm,
              }}
            >
              <AppText variant='labelSm' tone='muted' style={{ flex: 1 }}>
                {t("player")}
              </AppText>

              {rounds.map((round) => (
                <View key={round.id} style={{ minWidth: 26, paddingHorizontal: 4 }}>
                  <AppText variant='labelSm' tone='muted' align='center'>
                    {`${language === "ar" ? "ج" : "R"}${round.number}`}
                  </AppText>
                </View>
              ))}

              <View style={{ minWidth: 40, paddingHorizontal: spacing.xs }}>
                <AppText variant='labelSm' tone='muted' align='center'>
                  {t("total")}
                </AppText>
              </View>
            </View>
          ) : null}

          <View style={{ gap: spacing.sm }}>
            {players.map((player, index) => {
              const isWinner = index === 0;

              return (
                <View
                  key={player.userId}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.xs,
                    paddingHorizontal: spacing.sm,
                    paddingVertical: spacing.sm,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: isWinner ? colors.primary : colors.outlineVariant,
                    backgroundColor: isWinner ? colors.containerLow : "transparent",
                  }}
                >
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: radius.full,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isWinner ? colors.primary : colors.containerLow,
                    }}
                  >
                    <AppText
                      variant='labelSm'
                      align='center'
                      style={{ color: isWinner ? colors.onPrimary : colors.onSurfaceVariant }}
                    >
                      {index + 1}
                    </AppText>
                  </View>

                  <AppText variant='labelMd' numberOfLines={1} style={{ flex: 1 }}>
                    {withYouTag(player.name, player.userId === currentUserId, t("you"))}
                  </AppText>

                  {rounds.map((round) => (
                    <View
                      key={round.id}
                      style={{
                        minWidth: 26,
                        paddingHorizontal: 4,
                        paddingVertical: 2,
                        borderRadius: radius.sm,
                        backgroundColor: colors.containerLow,
                      }}
                    >
                      <AppText variant='monoMd' align='center' tone='muted'>
                        {player.perRound[round.id] ?? 0}
                      </AppText>
                    </View>
                  ))}

                  <View
                    style={{
                      minWidth: 40,
                      paddingHorizontal: spacing.xs,
                      paddingVertical: 2,
                      borderRadius: radius.sm,
                      backgroundColor: isWinner ? colors.primary : colors.successContainer,
                    }}
                  >
                    <AppText
                      variant='monoMd'
                      align='center'
                      style={{ color: isWinner ? colors.onPrimary : colors.onSuccessContainer }}
                    >
                      {player.total}
                    </AppText>
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        <View
          style={
            isDesktop
              ? {
                  gap: spacing.sm,
                  flex: 0.7,
                  padding: spacing.md,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: colors.outlineVariant,
                  backgroundColor: colors.container,
                }
              : { gap: spacing.sm }
          }
        >
          {isDesktop ? (
            <View style={{ gap: 2, marginBottom: spacing.xs, alignItems: "center" }}>
              <AppText variant='titleMd'>{t("matchOver")}</AppText>
              <AppText variant='bodyMd' tone='muted'>
                {t("matchOverHint")}
              </AppText>
            </View>
          ) : null}

          {isHost ? (
            <>
              <Button
                label={t("closeRoom")}
                icon='logout'
                loading={closing}
                disabled={closing}
                onPress={onCloseRoom}
              />
              <AppText variant='labelSm' tone='muted' align='center'>
                {t("closeRoomHint")}
              </AppText>
            </>
          ) : null}

          <Button label={t("backToRoom")} variant='secondary' icon='meeting-room' onPress={onBackToRoom} />
          {error ? <Button label={t("retry")} variant='ghost' onPress={onRetry} /> : null}
        </View>
        </View>
      </View>
      </Screen>
      {isDesktop ? null : <BottomBarView tabs={tabs} activeKey='games' onPress={goTab} />}
    </View>
  );
}
