import { useRef } from "react";
import { Pressable, TextInput, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";
import type { FriendProgress } from "@/features/game/useFriendsProgress";
import type { BusAnswers, BusCategory, SaveStatus } from "@/types/bus";
import type { RoundEndMode } from "@/types/room";

export type GameViewProps = {
  letter: string;
  roundNumber: number;
  remaining: number;
  endMode: RoundEndMode;
  categories: BusCategory[];
  answers: BusAnswers;
  filled: number;
  total: number;
  saveStatus: SaveStatus;
  finishing: boolean;
  error?: string;
  isFinished: boolean;
  friends: FriendProgress[];
  onChange: (category: string, value: string) => void;
  onExit: () => void;
  onBus: () => void;
  onShowResults: () => void;
};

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
  const { t } = useLanguage();
  const { colors } = useTheme();
  // Kept as the bare focus handle: the ref React Native hands back is the
  // platform instance, not the component type.
  const inputs = useRef<({ focus: () => void } | null)[]>([]);

  const urgent = remaining <= 10 && !isFinished;

  return (
    <Screen scroll edges={["top", "bottom"]}>
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        }}
      >
        <IconButton icon='close' label={t("exit")} onPress={onExit} />

        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}>
          <Badge label={t("roundNumber", { number: roundNumber })} tone='primary' />

          {endMode !== "bus" ? (
            <View
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                gap: spacing.xs,
                paddingHorizontal: spacing.sm,
                paddingVertical: 4,
                borderRadius: radius.full,
                backgroundColor: urgent ? colors.errorContainer : colors.container,
              }}
            >
              <Icon
                name='timer'
                size={16}
                color={urgent ? colors.error : colors.onSurfaceVariant}
              />
              <AppText
                variant='monoMd'
                align='center'
                style={{ color: urgent ? colors.error : colors.onSurface }}
              >
                {formatTime(remaining)}
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText variant='labelSm' tone='muted'>
          {saveLabel(saveStatus, t)}
        </AppText>
      </View>

      <View style={{ paddingHorizontal: spacing.md, gap: spacing.md }}>
        <Card
          style={{
            alignItems: "center",
            gap: spacing.xs,
            paddingVertical: spacing.lg,
            backgroundColor: colors.containerLow,
          }}
        >
          <AppText variant='labelMd' tone='muted'>
            {t("currentLetter")}
          </AppText>
          <AppText variant='displayLg' align='center' tone='accent'>
            {letter}
          </AppText>
          <AppText variant='bodyMd' tone='muted' align='center'>
            {t("typeWordsWithLetter", { letter })}
          </AppText>
        </Card>

        <View style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
            <AppText variant='labelMd' tone='muted'>
              {t("slotsCompleted", { done: filled, total })}
            </AppText>
            <AppText variant='labelSm' tone='muted'>
              {t("enterToMove")}
            </AppText>
          </View>
          <View
            style={{
              height: 8,
              borderRadius: radius.full,
              backgroundColor: colors.container,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${total === 0 ? 0 : Math.round((filled / total) * 100)}%`,
                height: "100%",
                backgroundColor: colors.secondary,
              }}
            />
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          {categories.map((category, index) => {
            const value = answers[category.id] ?? "";
            const done = value.trim().length > 0;

            return (
              <View
                key={category.id}
                style={{
                  flexDirection: "row-reverse",
                  alignItems: "center",
                  gap: spacing.sm,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: done ? colors.secondary : colors.outlineVariant,
                  backgroundColor: colors.containerLowest,
                }}
              >
                <AppText variant='labelMd' style={{ width: 74 }}>
                  {category.label}
                </AppText>

                <TextInput
                  value={value}
                  onChangeText={(next) => onChange(category.id, next)}
                  placeholder={t("placeAnswer", { category: category.label, letter })}
                  placeholderTextColor={colors.onSurfaceVariant}
                  editable={!isFinished}
                  returnKeyType='next'
                  onSubmitEditing={() => inputs.current[index + 1]?.focus()}
                  ref={(input) => {
                    inputs.current[index] = input;
                  }}
                  style={{
                    flex: 1,
                    height: 40,
                    color: colors.onSurface,
                    textAlign: "right",
                    fontSize: 16,
                  }}
                />

                <Icon
                  name={done ? "check-circle" : "radio-button-unchecked"}
                  size={18}
                  color={done ? colors.secondary : colors.onSurfaceVariant}
                />
              </View>
            );
          })}
        </View>

        <InlineError message={error} />

        {friends.length > 0 ? (
          <Card style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}>
              <AppText variant='titleMd' style={{ flex: 1 }}>
                {t("friendsProgress")}
              </AppText>
              <Badge label={t("live")} tone='success' />
            </View>

            {friends.map((friend) => (
              <View
                key={friend.userId}
                style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}
              >
                <Avatar size={28} />
                <AppText variant='bodyMd' style={{ flex: 1 }} numberOfLines={1}>
                  {friend.name}
                </AppText>
                <Badge
                  label={t("slotsShort", { done: friend.filled, total })}
                  tone={friend.filled >= total ? "success" : "muted"}
                />
              </View>
            ))}
          </Card>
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
        ) : (
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("busCompleteButton")}
            onPress={onBus}
            disabled={finishing}
            style={({ pressed }) => ({
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "center",
              gap: spacing.sm,
              minHeight: 60,
              borderRadius: radius.lg,
              backgroundColor: colors.secondary,
              opacity: finishing ? 0.6 : pressed ? 0.9 : 1,
            })}
          >
            <Icon name='directions-bus' size={26} color={colors.onPrimary} />
            <AppText variant='titleLg' tone='onPrimary' align='center'>
              {t("busCompleteButton")}
            </AppText>
          </Pressable>
        )}

        <Card style={{ gap: spacing.xs }}>
          <AppText variant='labelMd' tone='muted'>
            {t("scoringNote")}
          </AppText>
          <AppText variant='bodyMd' tone='muted'>
            {t("scoringNoteBody")}
          </AppText>
        </Card>
      </View>
    </Screen>
  );
}

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;

  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

function saveLabel(
  status: SaveStatus,
  t: (key: "saving" | "saved" | "saveFailed") => string,
) {
  if (status === "saving") return t("saving");
  if (status === "saved") return t("saved");
  if (status === "error") return t("saveFailed");

  return "";
}
