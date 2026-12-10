import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from "react-native";

import { answerPrompt, letterHeading, roundLanguage } from "@/lib/letters";
import { useLanguage } from "@/providers/LanguageProvider";
import { HEADER_HEIGHT, radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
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
  // The player's own finish: the server's stamp once he taps "خلصت", and the
  // seconds that came out of it, so the screen can show him the time.
  myFinishedAt?: string | null;
  myFinishSeconds?: number | null;
  finishingMe: boolean;
  myError?: string;
  onFinishMe: () => void;
  friends?: FriendProgress[];
  // Asks before leaving the room; false means there was nothing to guard.
  onRequestLeave: (destination?: string, after?: () => void | Promise<void>) => boolean;
  onChange: (category: string, value: string) => void;
  onBus: () => void;
  onShowResults: () => void;
  // A pull on the round reads it again: the clock, the room, the others' progress.
  onRefresh?: () => void | Promise<void>;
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
  myFinishedAt,
  myFinishSeconds,
  finishingMe,
  myError,
  onFinishMe,
  friends,
  onRequestLeave,
  onChange,
  onBus,
  onShowResults,
  onRefresh,
}: GameViewProps) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  // The phone keeps the tab bar on the round too, with the games tab lit, the
  // way the room and its builder draw it.
  const tabs = useBottomTabs();
  const goTab = (key: string) => {
    const destination = key === "index" ? "/" : key === "games" ? "/games" : "/profile";

    // Inside a room the tab asks first; a player who is not in one just moves.
    if (!onRequestLeave(destination)) router.navigate(destination);
  };

  const urgent = remaining <= 10 && !isFinished;

  // The answer fields run down the page, and the keyboard takes the bottom half
  // of a phone. When he moves into a field, the page brings that field up to the
  // top of what the keyboard leaves, so the box he types in and the button under
  // it stay in sight instead of hiding behind the keyboard.
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const fieldRefs = useRef<Record<string, React.ComponentRef<typeof TextInput> | null>>({});
  // The field he is in, and the scroll still waiting for the keyboard to settle.
  // A scroll that belongs to a field he has already left is dropped, so the page
  // never moves under a field he is not in.
  const focusedField = useRef<string | null>(null);
  const bringUpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopBringUp = () => {
    if (bringUpTimer.current) {
      clearTimeout(bringUpTimer.current);
      bringUpTimer.current = null;
    }
  };

  const bringFieldUp = (id: string) => {
    stopBringUp();

    // On a wide window the whole form is in sight and there is no keyboard to
    // make room for, so the page stays where it is.
    if (isDesktop) return;

    const field = fieldRefs.current[id];
    const scroller = scrollRef.current;

    if (!field || !scroller) return;

    // The keyboard opens after the field takes focus, and the page is shorter
    // once it is up, so the measurement waits for it to settle.
    bringUpTimer.current = setTimeout(() => {
      bringUpTimer.current = null;

      if (focusedField.current !== id) return;

      const content = scroller.getInnerViewNode?.();

      if (content == null) return;

      field.measureLayout(
        content,
        (_x, y) => {
          if (focusedField.current !== id) return;

          scroller.scrollTo({ y: Math.max(0, y - spacing.md), animated: true });
        },
        () => {},
      );
    }, 250);
  };

  useEffect(() => stopBringUp, []);

  // The round's own controls. On the phone they are the bar, with the clock
  // holding its middle; on the web the site's bar is the only bar, so they sit
  // as a row under it. There is no way out of a live round in the bar: the
  // player is in the round, and the tabs are the way off the screen.
  const roundPill = (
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
  );

  const clockPill =
    endMode !== "bus" ? (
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
    ) : null;

  // The room's own rule for how a round ends decides which button exists: the
  // bus stops a round that ends on the bus, so only those rooms carry its
  // button; the player's own finish only matters in a room that ends on the
  // clock, so a room that runs both does not ask him to declare himself done.
  const busButton = !isFinished && endMode !== "timer" ? (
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
        paddingVertical: spacing.sm,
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
  ) : null;

  // The round's own bar on the phone: the round number, the clock holding the
  // middle, and the bus button. It is pinned above the page, so a player who is
  // filling the lower boxes can still stop the round without scrolling back up,
  // and it is the height of every other phone header.
  const roundBar = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
        minHeight: HEADER_HEIGHT,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      {roundPill}
      <View style={{ flex: 1 }} />
      {busButton}
      {/* The clock holds the middle of the bar whatever the two ends carry, so
          it is laid over the row instead of being pushed around by them. */}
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
        {clockPill}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen
        scroll
        keyboardAvoiding
        scrollRef={scrollRef}
        onRefresh={onRefresh}
        edges={["top", "bottom"]}
        bleedTop={isDesktop ? <AppHeader onRequestLeave={onRequestLeave} /> : undefined}
        pinnedTop={isDesktop ? undefined : roundBar}
      >

        {isDesktop ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingHorizontal: spacing.md,
              paddingTop: spacing.md,
            }}
          >
            {roundPill}
            <View style={{ flex: 1 }} />
            {clockPill}
            {busButton}
          </View>
        ) : null}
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
                {letterHeading(letter, roundLanguage(letter))}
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
                ref={(node) => {
                  fieldRefs.current[category.id] = node;
                }}
                onFocus={() => {
                  focusedField.current = category.id;
                  bringFieldUp(category.id);
                }}
                onBlur={() => {
                  if (focusedField.current === category.id) {
                    focusedField.current = null;
                    stopBringUp();
                  }
                }}
                value={value}
                onChangeText={(next) => onChange(category.id, next)}
                placeholder={answerPrompt(category.label, letter, roundLanguage(letter))}
                placeholderTextColor={colors.onSurfaceVariant}
                editable={!isFinished && !myFinishedAt}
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

        <InlineError message={myError} />

        {!isFinished && !myFinishedAt && endMode === "timer" ? (
          <Button
            label={t("finishMe")}
            icon='check-circle'
            onPress={onFinishMe}
            loading={finishingMe}
            disabled={finishingMe}
          />
        ) : null}

        {myFinishedAt && !isFinished ? (
          <Card style={{ gap: spacing.sm, alignItems: "center" }}>
            <Icon name='check-circle' size={28} color={colors.success} />
            <AppText variant='titleMd' align='center'>
              {t("finishRecorded")}
            </AppText>
            {typeof myFinishSeconds === "number" ? (
              <AppText variant='monoMd' tone='muted' align='center'>
                {formatTime(Math.round(myFinishSeconds))}
              </AppText>
            ) : null}
            <AppText variant='bodyMd' tone='muted' align='center'>
              {t("waitingOthers")}
            </AppText>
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
        ) : null}
        </View>
      </View>
      </Screen>
      {isDesktop ? null : <BottomBarView tabs={tabs} activeKey='games' onPress={goTab} />}
    </View>
  );
}

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;

  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}
