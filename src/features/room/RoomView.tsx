import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { BUS_CATEGORIES } from "@/constants/busCategories";
import { formatRoomCode } from "@/lib/roomCode";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { withYouTag } from "@/lib/youTag";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppHeader } from "@/ui/AppHeader";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { BottomBarView, useBottomTabs } from "@/ui/BottomBar";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge, Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen, Section } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";
import { Segmented } from "@/ui/Segmented";
import { Stepper } from "@/ui/Stepper";
import { AddCategoryRow, CustomCategoryChip } from "@/ui/CustomCategory";
import type { RoomCategory } from "@/types/bus";
import type { Room, RoomPlayer, RoundEndMode } from "@/types/room";

export type RoomViewProps = {
  room: Room | null;
  players: RoomPlayer[];
  currentUserId?: string;
  isHost: boolean;
  currentPlayer?: RoomPlayer;
  allReady: boolean;
  actionLoading: boolean;
  error?: string;
  kicked: boolean;
  endMode: RoundEndMode;
  durationSeconds: number;
  roundsPerMatch: number;
  categoryIds: string[];
  customCategories: RoomCategory[];
  settingsSaving: boolean;
  linkCopied: boolean;
  onChangeEndMode: (mode: RoundEndMode) => void;
  onChangeDuration: (seconds: number) => void;
  onChangeRounds: (rounds: number) => void;
  onToggleCategory: (id: string) => void;
  onAddCustomCategory: (label: string) => void;
  onRemoveCustomCategory: (id: string) => void;
  onToggleReady: () => void;
  onStartGame: () => void;
  onStartNextRound: () => void;
  onLeave: () => void;
  // Asks before leaving the room; false means there was nothing to guard.
  onRequestLeave: (destination?: string) => boolean;
  onKick: (userId: string) => void;
  onRefresh: () => void;
  onCopyLink: () => void;
  onBackHome: () => void;
};

export function RoomView({
  room,
  players,
  currentUserId,
  isHost,
  currentPlayer,
  allReady,
  actionLoading,
  error,
  kicked,
  endMode,
  durationSeconds,
  roundsPerMatch,
  categoryIds,
  customCategories,
  settingsSaving,
  linkCopied,
  onChangeEndMode,
  onChangeDuration,
  onChangeRounds,
  onToggleCategory,
  onAddCustomCategory,
  onRemoveCustomCategory,
  onToggleReady,
  onStartGame,
  onStartNextRound,
  onLeave,
  onRequestLeave,
  onKick,
  onRefresh,
  onCopyLink,
  onBackHome,
}: RoomViewProps) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const tabs = useBottomTabs();

  // The phone's bar is drawn here too, on a screen that sits outside the tab
  // navigator, with the games tab lit the way the design draws it.
  const goTab = (key: string) => {
    const destination = key === "index" ? "/" : key === "games" ? "/games" : "/profile";

    // Inside a room the tab asks first; a player who is not in one just moves.
    if (!onRequestLeave(destination)) router.navigate(destination);
  };

  if (!room) {
    return (
      <View style={{ flex: 1 }}>
        <Screen scroll edges={["top"]} bleedTop={isDesktop ? <AppHeader /> : undefined}>
          {isDesktop ? null : <ScreenHeader title={t("roomTitle")} onBack={onBackHome} />}
          <View style={{ padding: spacing.md, gap: spacing.md }}>
            <Card style={{ gap: spacing.sm, alignItems: "center" }}>
              <Icon name='meeting-room' size={28} tone='muted' />
              <AppText variant='titleMd' align='center'>
                {error || t("roomMissing")}
              </AppText>
              <Button label={t("retry")} variant='secondary' onPress={onRefresh} />
            </Card>
          </View>
        </Screen>
        {isDesktop ? null : <BottomBarView tabs={tabs} activeKey='games' onPress={goTab} />}
      </View>
    );
  }

  const playing = room.status === "playing";

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll edges={["top"]} bleedTop={isDesktop ? <AppHeader /> : undefined}>
        {/* The phone keeps the room's own bar, the way back and the title and
            nothing else: the code is already large in the invite card, and the
            two switches live on the account page. The web wears the site bar. */}
        {isDesktop ? null : <ScreenHeader title={t("roomTitle")} onBack={() => onRequestLeave("/")} />}

      <View
        style={{
          padding: spacing.md,
          gap: spacing.lg,
          ...(isDesktop ? { flexDirection: "row", alignItems: "flex-start" } : null),
        }}
      >
        {kicked ? (
          <Card style={{ gap: spacing.sm }}>
            <AppText variant='titleMd'>{error || "تم إخراجك من الغرفة"}</AppText>
            <Button label={t("back")} variant='secondary' onPress={onBackHome} />
          </Card>
        ) : null}

        <View style={isDesktop ? { flex: 1, gap: spacing.lg } : { gap: spacing.lg }}>
          <InviteCard room={room} linkCopied={linkCopied} onCopyLink={onCopyLink} />

        <Section
          title={t("playersInRoom")}
          action={
            <Badge
              label={`${players.length}/${room.max_players}`}
              tone={players.length >= room.max_players ? "warning" : "primary"}
            />
          }
        >
          <Card padded={false}>
            {players.map((player, index) => (
              <PlayerRow
                key={player.id}
                player={player}
                isYou={player.user_id === currentUserId}
                canKick={isHost && player.user_id !== currentUserId}
                showDivider={index > 0}
                onKick={() => onKick(player.user_id)}
              />
            ))}
            {players.length === 1 ? (
              <AppText variant='labelMd' tone='muted' style={{ padding: spacing.md }}>
                {t("inviteHint")}
              </AppText>
            ) : null}
          </Card>
        </Section>
        </View>

        <View style={isDesktop ? { flex: 1.2, gap: spacing.lg } : { gap: spacing.lg }}>
        {isHost ? (
          <HostSettings
            endMode={endMode}
            durationSeconds={durationSeconds}
            roundsPerMatch={roundsPerMatch}
            categoryIds={categoryIds}
            customCategories={customCategories}
            saving={settingsSaving}
            onChangeEndMode={onChangeEndMode}
            onChangeDuration={onChangeDuration}
            onChangeRounds={onChangeRounds}
            onToggleCategory={onToggleCategory}
            onAddCustomCategory={onAddCustomCategory}
            onRemoveCustomCategory={onRemoveCustomCategory}
          />
        ) : (
          <PlayerSettings
            endMode={endMode}
            durationSeconds={durationSeconds}
            roundsPerMatch={roundsPerMatch}
            categoryIds={categoryIds}
            customCategories={customCategories}
          />
        )}

        <InlineError message={error} />

        {isHost ? (
          <View style={{ gap: spacing.sm }}>
            <Button
              label={
                playing
                  ? t("startNextRound")
                  : allReady
                    ? t("startGameWithCount", { count: players.length })
                    : t("waitingReady")
              }
              icon='play-arrow'
              disabled={!allReady || actionLoading}
              loading={actionLoading}
              onPress={playing ? onStartNextRound : onStartGame}
            />
            <AppText variant='labelSm' tone='muted' align='center'>
              {t("hostHint")}
            </AppText>
          </View>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Button
              label={currentPlayer?.is_ready ? t("gettingReady") : t("imReady")}
              variant={currentPlayer?.is_ready ? "secondary" : "success"}
              icon={currentPlayer?.is_ready ? "check" : "pan-tool"}
              loading={actionLoading}
              onPress={onToggleReady}
            />
            <AppText variant='labelSm' tone='muted' align='center'>
              {t("waitingHost", { name: hostName(players) })}
            </AppText>
          </View>
        )}

        <Pressable
          accessibilityRole='button'
          onPress={() => onRequestLeave("/")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: spacing.xs,
            paddingVertical: spacing.sm,
          }}
        >
          <Icon name='logout' size={16} tone='muted' />
          <AppText variant='labelMd' tone='muted'>
            {t("exit")}
          </AppText>
        </Pressable>
        </View>
      </View>
      </Screen>
      {isDesktop ? null : <BottomBarView tabs={tabs} activeKey='games' onPress={goTab} />}
    </View>
  );
}

function hostName(players: RoomPlayer[]) {
  return players.find((player) => player.is_host)?.display_name ?? "صاحب الغرفة";
}

function InviteCard({
  room,
  linkCopied,
  onCopyLink,
}: {
  room: Room;
  linkCopied: boolean;
  onCopyLink: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: spacing.xs }}>
      <AppText variant='titleMd'>{t("inviteFriends")}</AppText>

      <AppText variant='labelSm' tone='muted'>
        {t("roomCode")}
      </AppText>

      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <AppText
          variant='headlineLg'
          tone='primary'
          numberOfLines={1}
          style={{ flex: 1, letterSpacing: 4 }}
        >
          {formatRoomCode(room.code)}
        </AppText>

        <Pressable
          accessibilityRole='button'
          onPress={onCopyLink}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.outlineVariant,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Icon name={linkCopied ? "check" : "content-copy"} size={16} tone='accent' />
          <AppText variant='labelMd' tone='primary'>
            {linkCopied ? t("linkCopied") : t("copyLink")}
          </AppText>
        </Pressable>
      </View>
    </Card>
  );
}

function PlayerRow({
  player,
  isYou,
  canKick,
  showDivider,
  onKick,
}: {
  player: RoomPlayer;
  isYou: boolean;
  canKick: boolean;
  showDivider: boolean;
  onKick: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderTopWidth: showDivider ? 1 : 0,
        borderTopColor: colors.outlineVariant,
        ...(player.is_host
          ? {
              borderWidth: 1,
              borderColor: colors.primary,
              borderRadius: radius.md,
              marginTop: showDivider ? spacing.xs : 0,
            }
          : null),
      }}
    >
      <View
        style={{
          borderRadius: radius.full,
          borderWidth: player.is_host ? 2 : 0,
          borderColor: colors.primary,
        }}
      >
        <Avatar size={40} />
      </View>

      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
        <AppText variant='titleMd' numberOfLines={1}>
          {withYouTag(player.display_name, isYou, t("you"))}
        </AppText>

        {player.is_host ? <Badge label={t("host")} tone='primary' /> : null}
      </View>

      {player.is_ready ? (
        <Badge label={t("ready")} tone='success' />
      ) : (
        <Badge label={t("gettingReady")} tone='warning' />
      )}

      {canKick ? <IconButton icon='person-remove' label='kick' onPress={onKick} tone='muted' /> : null}
    </View>
  );
}

function HostSettings({
  endMode,
  durationSeconds,
  roundsPerMatch,
  categoryIds,
  customCategories,
  saving,
  onChangeEndMode,
  onChangeDuration,
  onChangeRounds,
  onToggleCategory,
  onAddCustomCategory,
  onRemoveCustomCategory,
}: {
  endMode: RoundEndMode;
  durationSeconds: number;
  roundsPerMatch: number;
  categoryIds: string[];
  customCategories: RoomCategory[];
  saving: boolean;
  onChangeEndMode: (mode: RoundEndMode) => void;
  onChangeDuration: (seconds: number) => void;
  onChangeRounds: (rounds: number) => void;
  onToggleCategory: (id: string) => void;
  onAddCustomCategory: (label: string) => void;
  onRemoveCustomCategory: (id: string) => void;
}) {
  const { t } = useLanguage();
  const [newCategory, setNewCategory] = useState("");

  const handleAdd = () => {
    if (newCategory.trim().length === 0) return;

    onAddCustomCategory(newCategory);
    setNewCategory("");
  };

  return (
    <Section title={t("hostControls")} hint={t("roundEndHint")}>
      <Card style={{ gap: spacing.md }}>
        <AppText variant='labelMd' tone='muted'>
          {t("roundEndMode")}
        </AppText>

        <Segmented
          value={endMode}
          disabled={saving}
          onChange={onChangeEndMode}
          options={[
            { value: "timer", label: t("endByTimer"), icon: "timer" },
            { value: "bus", label: t("endByBus"), icon: "directions-bus" },
            { value: "both", label: t("endByBoth"), icon: "bolt" },
          ]}
        />

        <AppText variant='labelSm' tone='muted'>
          {endMode === "timer"
            ? t("endByTimerHint")
            : endMode === "bus"
              ? t("endByBusHint")
              : t("endByBothHint")}
        </AppText>

      </Card>

      <View style={{ flexDirection: "row", alignItems: "stretch", gap: spacing.sm }}>
        <SettingStepper
          label={t("roundDuration")}
          value={durationSeconds}
          onChange={onChangeDuration}
          min={15}
          max={300}
          step={15}
          disabled={saving}
        />

        <Card style={{ flex: 1, gap: spacing.sm }}>
          <AppText variant='labelMd' tone='muted' numberOfLines={1}>
            {t("roundsCount")}
          </AppText>
          <Segmented
            value={String(roundsPerMatch)}
            onChange={(next) => onChangeRounds(Number(next))}
            disabled={saving}
            options={roundsOptions(roundsPerMatch)}
          />
        </Card>
      </View>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant='labelMd' tone='muted'>
          {t("categoriesTitle")}
        </AppText>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {BUS_CATEGORIES.map((category) => (
            <Chip
              key={category.id}
              label={category.label}
              selected={categoryIds.includes(category.id)}
              disabled={saving}
              onPress={() => onToggleCategory(category.id)}
            />
          ))}

          {customCategories.map((category) => (
            <CustomCategoryChip
              key={category.id}
              label={category.label}
              disabled={saving}
              onRemove={() => onRemoveCustomCategory(category.id)}
            />
          ))}
        </View>

        <AddCategoryRow
          value={newCategory}
          placeholder={t("newCategoryPlaceholder")}
          addLabel={t("addCategory")}
          disabled={saving}
          onChange={setNewCategory}
          onAdd={handleAdd}
        />
        <AppText variant='labelSm' tone='muted'>
          {t("categoriesSelectedCount", { count: categoryIds.length })}
        </AppText>
      </Card>
    </Section>
  );
}

function PlayerSettings({
  endMode,
  durationSeconds,
  roundsPerMatch,
  categoryIds,
  customCategories,
}: {
  endMode: RoundEndMode;
  durationSeconds: number;
  roundsPerMatch: number;
  categoryIds: string[];
  customCategories: RoomCategory[];
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Section title={t("hostSettings")}>
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Icon name='lock' size={16} tone='muted' />
          <AppText variant='labelMd' tone='muted'>
            {t("roundEndMode")}
          </AppText>
        </View>
        <AppText variant='titleMd'>
          {endMode === "timer" ? t("endByTimer") : endMode === "bus" ? t("endByBus") : t("endByBoth")}
        </AppText>

        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <SettingValue label={t("roundDuration")} value={`${durationSeconds} ${t("secondsShort")}`} />
          <SettingValue label={t("roundsCount")} value={String(roundsPerMatch)} />
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {BUS_CATEGORIES.filter((category) => categoryIds.includes(category.id)).map((category) => (
            <Chip key={category.id} label={category.label} selected />
          ))}

          {customCategories
            .filter((category) => categoryIds.includes(category.id))
            .map((category) => (
              <CustomCategoryChip key={category.id} label={category.label} />
            ))}
        </View>

        <AppText variant='labelSm' tone='muted' style={{ color: colors.onSurfaceVariant }}>
          {t("categoriesLockedHint")}
        </AppText>
      </Card>
    </Section>
  );
}

// One of the two number cards the design puts under the round-end choice: the
// label, then the value between a minus and a plus.
// A match is three, five or seven rounds, picked from a fixed row rather than
// typed in. A room made before this row existed keeps its number as an extra
// choice so the host can still see what it is set to.
const ROUND_CHOICES = [3, 5, 7];

function roundsOptions(current: number) {
  const choices = ROUND_CHOICES.includes(current)
    ? ROUND_CHOICES
    : [...ROUND_CHOICES, current];

  return choices.map((rounds) => ({
    value: String(rounds),
    label: String(rounds),
  }));
}

function SettingStepper({
  label,
  value,
  onChange,
  min,
  max,
  step,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
}) {
  const move = (direction: -1 | 1) => {
    const next = Math.min(max, Math.max(min, value + direction * step));

    if (next !== value) onChange(next);
  };

  return (
    <Card style={{ flex: 1, gap: spacing.sm }}>
      <AppText variant='labelMd' tone='muted' numberOfLines={1}>
        {label}
      </AppText>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <StepButton icon='remove' label='-' onPress={() => move(-1)} disabled={disabled || value <= min} />
        <AppText variant='headlineLg' align='center'>
          {value}
        </AppText>
        <StepButton icon='add' label='+' onPress={() => move(1)} disabled={disabled || value >= max} />
      </View>
    </Card>
  );
}

function StepButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: "add" | "remove";
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={{
        width: 36,
        height: 36,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon name={icon} size={18} tone='muted' />
    </Pressable>
  );
}

// The player sees the host's numbers without the buttons.
function SettingValue({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1, gap: spacing.xs }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
        <Icon name='lock' size={14} tone='muted' />
        <AppText variant='labelSm' tone='muted' numberOfLines={1}>
          {label}
        </AppText>
      </View>
      <AppText variant='headlineMd' align='center'>
        {value}
      </AppText>
    </Card>
  );
}
