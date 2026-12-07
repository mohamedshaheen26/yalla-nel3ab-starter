import { Pressable, TextInput, View } from "react-native";

import { letterHeading } from "@/lib/letters";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";
import type { BusAnswers, RoomCategory, SaveStatus } from "@/types/bus";
import type { FriendProgress } from "./useFriendsProgress";
import type { RoundEndMode } from "@/types/room";

export type GameViewProps = {
  letter: string;
  roundNumber: number;
  remaining: number;
  endMode: RoundEndMode;
  categories: RoomCategory[];
  answers: BusAnswers;
  filled: number;
  total: number;
  saveStatus: SaveStatus;
  finishing: boolean;
  error?: string;
  isFinished: boolean;
  friends?: FriendProgress[];
  onChange: (category: string, value: string) => void;
  onExit: () => void;
  onBus: () => void;
  onShowResults: () => void;
};

// The round itself, laid out the way the design draws it: one bar with the
// clock and the bus button, the letter card, then one card per box.
export function GameView({
  letter,
  roundNumber,
  remaining,
  endMode,
  categories,
  answers,
  filled,
  total,
  saveStatus,
  finishing,
  error,
  isFinished,
  friends,
  onChange,
  onExit,
  onBus,
  onShowResults,
}: GameViewProps) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  const urgent = remaining <= 10 && !isFinished;

  return (
    <Screen scroll edges={["top", "bottom"]}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.xs,
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          borderBottomWidth: 1,
          borderBottomColor: colors.outlineVariant,
          backgroundColor: colors.containerLowest,
        }}
      >
        <IconButton
          icon='logout'
          label={t("exit")}
          onPress={onExit}
          tone='muted'
          mirror={language === "ar"}
        />

        <View
          style={{
            paddingHorizontal: spacing.sm,
            paddingVertical: 4,
            borderRadius: radius.full,
            backgroundColor: colors.containerLow,
          }}
        >
          <AppText variant='labelSm' tone='muted' numberOfLines={1}>
            {t("roundNumber", { number: roundNumber })}
          </AppText>
        </View>

        <View style={{ flex: 1 }} />

        {!isFinished ? (
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("busCompleteButton")}
            onPress={onBus}
            disabled={finishing}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: spacing.sm,
              paddingVertical: 6,
              borderRadius: radius.md,
              backgroundColor: colors.secondary,
              opacity: finishing ? 0.6 : pressed ? 0.9 : 1,
            })}
          >
            <Icon name='directions-bus' size={16} color={colors.onPrimary} />
            <AppText variant='labelMd' tone='onPrimary' numberOfLines={1}>
              {t("busCompleteButton")}
            </AppText>
          </Pressable>
        ) : null}

        {/* The clock holds the middle of the bar whatever the two ends carry,
            so it is laid over the row instead of being pushed around by them. */}
        {endMode !== "bus" ? (
          <View
            pointerEvents='none'
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: radius.full,
                backgroundColor: urgent ? colors.errorContainer : colors.gold,
              }}
            >
              <AppText
                variant='monoMd'
                align='center'
                numberOfLines={1}
                style={{ color: urgent ? colors.error : "#221A06" }}
              >
                {formatTime(remaining)}
              </AppText>
              <Icon name='timer' size={14} color={urgent ? colors.error : "#221A06"} />
            </View>
          </View>
        ) : null}
      </View>

      <View
        style={{
          padding: spacing.md,
          gap: spacing.md,
          ...(isDesktop ? { flexDirection: "row", alignItems: "flex-start" } : null),
        }}
      >
        {friends && friends.length > 0 ? (
          <Card style={isDesktop ? { flex: 0.7, gap: spacing.sm } : { gap: spacing.sm }}>
            <AppText variant='titleMd'>{t("friendsProgress")}</AppText>

            {friends.map((friend) => (
              <View
                key={friend.userId}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: spacing.sm,
                  paddingHorizontal: spacing.sm,
                  paddingVertical: isDesktop ? spacing.sm : 6,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: colors.outlineVariant,
                }}
              >
                <AppText variant='labelMd' numberOfLines={1} style={{ flex: 1 }}>
                  {friend.name}
                </AppText>
                <AppText variant='monoMd' tone='muted'>
                  {`${friend.filled}/${total}`}
                </AppText>
              </View>
            ))}
          </Card>
        ) : null}

        <View style={{ flex: isDesktop ? 1.3 : 1, gap: spacing.md }}>
        <Card style={{ gap: spacing.md }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: radius.md,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.primary,
              }}
            >
              <AppText variant='headlineLg' tone='onPrimary' align='center'>
                {letter}
              </AppText>
            </View>

            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant='labelSm' tone='primary'>
                {t("currentLetter")}
              </AppText>
              <AppText variant='titleLg'>
                {letterHeading(letter, language)}
              </AppText>
            </View>

            <View style={{ alignItems: "center", gap: 2 }}>
              <Badge
                label={`${filled}/${total}`}
                tone={filled >= total ? "success" : "primary"}
              />
              <AppText variant='labelSm' tone='muted'>
                {t("completed")}
              </AppText>
            </View>
          </View>
        </Card>

        <View
          style={
            isDesktop
              ? { flexDirection: "row", flexWrap: "wrap", gap: spacing.md }
              : { gap: spacing.md }
          }
        >
        {categories.map((category) => {
          const value = answers[category.id] ?? "";
          const done = value.trim().length > 0;

          return (
            <Card
              key={category.id}
              style={{
                gap: spacing.sm,
                borderColor: done ? colors.outlineVariant : colors.primary,
                ...(isDesktop ? { width: "48%" } : null),
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <AppText variant='labelMd' style={{ color: done ? colors.onSurface : colors.primary }}>
                  {category.label}
                </AppText>

                {done ? (
                  <Icon name='check-circle' size={18} color={colors.success} />
                ) : (
                  <AppText variant='labelSm' tone='primary'>
                    {t("required")}
                  </AppText>
                )}
              </View>

              <TextInput
                value={value}
                onChangeText={(next) => onChange(category.id, next)}
                placeholder={t("placeAnswer", { category: category.label, letter })}
                placeholderTextColor={colors.onSurfaceVariant}
                editable={!isFinished}
                style={{
                  height: 44,
                  paddingHorizontal: spacing.md,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: done ? colors.outlineVariant : colors.primary,
                  backgroundColor: colors.containerLow,
                  color: colors.onSurface,
                  textAlign: "auto",
                  fontSize: 16,
                }}
              />
            </Card>
          );
        })}

        {isDesktop ? (
          <Card style={{ gap: 2, width: "48%" }}>
            <AppText variant='labelMd'>{t("pointsSplitTitle")}</AppText>
            <AppText variant='labelSm' tone='muted'>
              {t("pointsSplitBody")}
            </AppText>
          </Card>
        ) : null}
        </View>

        <InlineError message={error} />

        {saveStatus === "saving" || saveStatus === "error" ? (
          <AppText variant='labelSm' tone={saveStatus === "error" ? "error" : "muted"} align='center'>
            {saveStatus === "error" ? t("saveFailed") : t("saving")}
          </AppText>
        ) : null}

        {isFinished ? (
          <Card style={{ gap: spacing.sm, alignItems: "center" }}>
            <Icon name='directions-bus' size={28} tone='accent' />
            <AppText variant='titleMd' align='center'>
              {t("roundStopped")}
            </AppText>
            <AppText variant='bodyMd' tone='muted' align='center'>
              {t("collectingAnswers")}
            </AppText>
            <Button label={t("showResults")} variant='secondary' onPress={onShowResults} />
          </Card>
        ) : null}
        </View>
      </View>
    </Screen>
  );
}

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;

  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}
