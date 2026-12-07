import { router } from "expo-router";
import { useState } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";

import { BUS_CATEGORIES } from "@/constants/busCategories";
import { useAvatar } from "@/lib/avatar";
import { formatRoomCode } from "@/lib/roomCode";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { CONTENT_MAX_WIDTH, useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { withYouTag } from "@/lib/youTag";
import { AppHeader } from "@/ui/AppHeader";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { BottomBarView, useBottomTabs } from "@/ui/BottomBar";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge, Chip } from "@/ui/Chip";
import { Icon, type IconName } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen, Section } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";
import { Segmented } from "@/ui/Segmented";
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

  // The two columns the design splits the lobby into: the host's setup on the
  // wide side, the invite and the players on the narrow one. On the phone the
  // same blocks stack, invite and players first.
  const rail = (
    <View style={{ gap: spacing.lg }}>
      <InviteCard room={room} linkCopied={linkCopied} onCopyLink={onCopyLink} />

      <PlayersCard
        room={room}
        players={players}
        currentUserId={currentUserId}
        isHost={isHost}
        readyBusy={actionLoading}
        onToggleReady={onToggleReady}
        onKick={onKick}
      />
    </View>
  );

  const setup = (
    <View style={{ gap: spacing.lg }}>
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
            label={t("startGameWithCount", { count: players.length })}
            icon='play-arrow'
            disabled={!allReady || actionLoading}
            loading={actionLoading}
            onPress={playing ? onStartNextRound : onStartGame}
          />
          {/* The design draws this button with everyone ready, so it never shows
              a reason. It is disabled until they are, and this says why. */}
          {allReady ? null : (
            <AppText variant='labelMd' tone='muted' align='center'>
              {t("waitingReady")}
            </AppText>
          )}
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Button
            label={currentPlayer?.is_ready ? t("gettingReady") : t("imReady")}
            variant={currentPlayer?.is_ready ? "secondary" : "success"}
            icon={currentPlayer?.is_ready ? "check-circle" : "pan-tool"}
            loading={actionLoading}
            onPress={onToggleReady}
          />
          <AppText variant='labelMd' tone='muted' align='center'>
            {t("waitingHost", { name: hostName(players) })}
          </AppText>
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Screen
        scroll
        edges={["top"]}
        bleedTop={<RoomHeader room={room} onBack={() => onRequestLeave("/")} />}
      >
        <View
          style={{
            paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
            paddingTop: spacing.lg,
            // The phone's tab bar sits over the page, so the last button has to
            // come up above it.
            paddingBottom: isDesktop ? spacing.lg : spacing.section + spacing.lg,
            gap: spacing.lg,
          }}
        >
          {kicked ? (
            <Card style={{ gap: spacing.sm }}>
              <AppText variant='titleMd'>{error || t("kickedFromRoom")}</AppText>
              <Button label={t("back")} variant='secondary' onPress={onBackHome} />
            </Card>
          ) : null}

          {isDesktop ? (
            <View style={{ flexDirection: "row", gap: spacing.xl, alignItems: "flex-start" }}>
              <View style={{ flex: 2, minWidth: 0 }}>{setup}</View>
              <View style={{ flex: 1, minWidth: 0 }}>{rail}</View>
            </View>
          ) : (
            <>
              {rail}
              {setup}
            </>
          )}
        </View>
      </Screen>
      {isDesktop ? null : <BottomBarView tabs={tabs} activeKey='games' onPress={goTab} />}
    </View>
  );
}

function hostName(players: RoomPlayer[]) {
  return players.find((player) => player.is_host)?.display_name ?? "صاحب الغرفة";
}

// The room's own bar, the way the design draws it: the way back and the room's
// name on the phone, and on the web also the line under the name, the code, the
// two switches and the player. It runs edge to edge above the page column.
function RoomHeader({ room, onBack }: { room: Room; onBack: () => void }) {
  const { t, language, toggleLanguage } = useLanguage();
  const { colors, isDark, toggleScheme } = useTheme();
  const isDesktop = useIsDesktop();
  const { user, displayName } = useAuth();
  const { avatarKey } = useAvatar();
  const { width } = useWindowDimensions();

  const columnWidth = Math.min(CONTENT_MAX_WIDTH, Math.max(0, width - spacing.xl * 2));
  const signedIn = Boolean(user);
  const backIcon: IconName = language === "ar" ? "arrow-forward" : "arrow-back";

  return (
    <View
      style={{
        width: "100%",
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      <View
        style={{
          width: isDesktop ? columnWidth : "100%",
          maxWidth: CONTENT_MAX_WIDTH,
          alignSelf: "center",
          flexDirection: "row",
          alignItems: "center",
          gap: isDesktop ? spacing.md : spacing.sm,
          paddingHorizontal: isDesktop ? 0 : spacing.md,
          paddingVertical: isDesktop ? spacing.md : spacing.sm,
        }}
      >
        {isDesktop ? (
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("backToGames")}
            onPress={onBack}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              backgroundColor: colors.containerLowest,
              flexShrink: 0,
            }}
          >
            <Icon name={backIcon} size={20} />
            <AppText variant='labelLg' numberOfLines={1}>
              {t("backToGames")}
            </AppText>
          </Pressable>
        ) : (
          <IconButton icon={backIcon} label={t("backToGames")} onPress={onBack} />
        )}

        <View style={{ flexShrink: 1, gap: 2 }}>
          <AppText variant={isDesktop ? "titleLg" : "titleMd"} numberOfLines={2}>
            {t("roomTitle")}
          </AppText>
          {isDesktop ? (
            <AppText variant='labelSm' tone='muted' numberOfLines={1}>
              {t("roomSubtitle")}
            </AppText>
          ) : null}
        </View>

        <View style={{ flex: 1, minWidth: spacing.sm }} />

        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <HeaderSwitch
            icon={isDark ? "light-mode" : "dark-mode"}
            label={t("theme")}
            onPress={toggleScheme}
          />
          <HeaderSwitch
            label={language === "ar" ? "EN" : "عربي"}
            onPress={toggleLanguage}
            mono
          />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingHorizontal: isDesktop ? spacing.md : spacing.sm,
              paddingVertical: isDesktop ? 6 : 4,
              borderRadius: radius.full,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              backgroundColor: colors.container,
            }}
          >
            {isDesktop ? (
              <AppText variant='labelMd' tone='muted' numberOfLines={1}>
                {t("roomCodeShort")}
              </AppText>
            ) : null}
            <AppText variant='monoMd' tone='primary' numberOfLines={1}>
              {formatRoomCode(room.code)}
            </AppText>
          </View>

          {isDesktop && signedIn ? (
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={displayName ?? t("player")}
              onPress={() => router.push("/profile")}
              style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs, flexShrink: 0 }}
            >
              <Avatar avatarKey={avatarKey} size={36} />
              <AppText variant='labelMd' numberOfLines={1} style={{ maxWidth: 110 }}>
                {displayName ?? t("player")}
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

// A small round switch in the room's bar: the theme and the language.
function HeaderSwitch({
  icon,
  label,
  mono,
  onPress,
}: {
  icon?: IconName;
  label: string;
  mono?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        minWidth: 34,
        height: 34,
        paddingHorizontal: mono ? spacing.sm : 0,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon ? (
        <Icon name={icon} size={18} />
      ) : (
        <AppText variant='monoMd' numberOfLines={1}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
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
    <Card style={{ gap: spacing.md, borderRadius: radius.xl }}>
      <View style={{ gap: 2 }}>
        <AppText variant='titleLg'>{t("inviteFriends")}</AppText>
        <AppText variant='labelMd' tone='muted'>
          {t("inviteHint")}
        </AppText>
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
          padding: spacing.sm,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
          backgroundColor: colors.containerLow,
        }}
      >
        <AppText variant='monoLg' tone='primary' numberOfLines={1} style={{ flex: 1 }}>
          {formatRoomCode(room.code)}
        </AppText>

        <Pressable
          accessibilityRole='button'
          accessibilityLabel={t("copyLink")}
          onPress={onCopyLink}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.outlineVariant,
            backgroundColor: colors.containerLowest,
            opacity: pressed ? 0.8 : 1,
            flexShrink: 0,
          })}
        >
          <Icon name={linkCopied ? "check" : "content-copy"} size={16} tone='accent' />
          <AppText variant='labelMd'>
            {linkCopied ? t("linkCopied") : t("copyLink")}
          </AppText>
        </Pressable>
      </View>
    </Card>
  );
}

function PlayersCard({
  room,
  players,
  currentUserId,
  isHost,
  readyBusy,
  onToggleReady,
  onKick,
}: {
  room: Room;
  players: RoomPlayer[];
  currentUserId?: string;
  isHost: boolean;
  readyBusy: boolean;
  onToggleReady: () => void;
  onKick: (userId: string) => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: spacing.md, borderRadius: radius.xl }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
        }}
      >
        <AppText variant='titleLg' numberOfLines={1} style={{ flexShrink: 1 }}>
          {t("playersInRoom")}
        </AppText>
        <Badge
          label={`${players.length}/${room.max_players}`}
          tone={players.length >= room.max_players ? "warning" : "primary"}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        {players.map((player) => {
          const isYou = player.user_id === currentUserId;

          return (
            <PlayerRow
              key={player.id}
              player={player}
              isYou={isYou}
              canKick={isHost && !isYou}
              // The player's own row carries the switch for his state, the host's
              // included: the design gives every row a state pill and no one else
              // can set it for him.
              onToggleReady={isYou ? onToggleReady : undefined}
              readyBusy={readyBusy}
              onKick={() => onKick(player.user_id)}
            />
          );
        })}
      </View>

      {players.length === 1 ? (
        <AppText variant='labelMd' tone='muted'>
          {t("inviteHint")}
        </AppText>
      ) : null}
    </Card>
  );
}

function PlayerRow({
  player,
  isYou,
  canKick,
  readyBusy,
  onToggleReady,
  onKick,
}: {
  player: RoomPlayer;
  isYou: boolean;
  canKick: boolean;
  readyBusy: boolean;
  onToggleReady?: () => void;
  onKick: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isHost = player.is_host;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
        paddingHorizontal: spacing.sm,
        paddingVertical: isHost ? 12 : 10,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: isHost ? colors.primary : colors.outlineVariant,
        backgroundColor: isHost ? colors.container : colors.containerLow,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, flexShrink: 1 }}>
        <View>
          <View
            style={{
              borderRadius: radius.full,
              borderWidth: isHost ? 2 : 1,
              borderColor: isHost ? colors.primary : colors.outlineVariant,
            }}
          >
            <Avatar size={isHost ? 38 : 34} />
          </View>

          {isHost ? (
            <View
              style={{
                position: "absolute",
                top: -4,
                end: -4,
                width: 18,
                height: 18,
                borderRadius: radius.full,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name='workspace-premium' size={11} tone='onPrimary' />
            </View>
          ) : null}
        </View>

        <View style={{ gap: 1, flexShrink: 1, alignItems: "flex-start" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs, flexWrap: "wrap" }}>
            <AppText variant='labelLg' numberOfLines={1}>
              {withYouTag(player.display_name, isYou, t("you"))}
            </AppText>
            {isHost ? <Badge label={t("host")} tone='primary' /> : null}
          </View>

          {isHost ? (
            <AppText variant='labelSm' numberOfLines={1} style={{ color: colors.accentText }}>
              {t("hostHint")}
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, flexShrink: 0 }}>
        <StatePill
          ready={player.is_ready}
          label={player.is_ready ? t("ready") : t("gettingReady")}
          onPress={onToggleReady}
          disabled={readyBusy}
        />

        {canKick ? (
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("kick")}
            onPress={onKick}
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              backgroundColor: colors.containerLowest,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Icon name='person-remove' size={17} tone='muted' />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// The ready state as the design draws it: a small pill on the row. On the
// player's own row it is also the switch.
function StatePill({
  ready,
  label,
  onPress,
  disabled,
}: {
  ready: boolean;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  const body = (
    <AppText
      variant='labelMd'
      numberOfLines={1}
      style={{ color: ready ? colors.onSuccessContainer : colors.onWarningContainer }}
    >
      {label}
    </AppText>
  );

  const pill = {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: ready ? colors.successContainer : colors.warningContainer,
    opacity: disabled ? 0.7 : 1,
  } as const;

  if (!onPress) return <View style={pill}>{body}</View>;

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={label}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={pill}
    >
      {body}
    </Pressable>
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
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const [newCategory, setNewCategory] = useState("");

  const handleAdd = () => {
    if (newCategory.trim().length === 0) return;

    onAddCustomCategory(newCategory);
    setNewCategory("");
  };

  // Nothing is timing the round when the bus ends it, so its length is not a
  // setting the room has in that mode.
  const showDuration = endMode !== "bus";

  return (
    <View style={{ gap: spacing.lg }}>
      <Card style={{ gap: spacing.md, borderRadius: radius.xl }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: spacing.sm,
          }}
        >
          <View style={{ gap: 2, flexShrink: 1 }}>
            <AppText variant='titleLg' numberOfLines={2}>
              {t("roundEndMode")}
            </AppText>
            {isDesktop ? (
              <AppText variant='labelMd' tone='muted'>
                {t("roundEndHint")}
              </AppText>
            ) : null}
          </View>

          <View
            style={{
              paddingHorizontal: isDesktop ? 12 : 0,
              paddingVertical: isDesktop ? 4 : 0,
              borderRadius: radius.full,
              backgroundColor: isDesktop ? colors.container : "transparent",
              flexShrink: 0,
            }}
          >
            <AppText variant='labelMd' numberOfLines={1} style={{ color: colors.accentText }}>
              {t("hostControls")}
            </AppText>
          </View>
        </View>

        <Segmented
          value={endMode}
          disabled={saving}
          row={isDesktop}
          onChange={onChangeEndMode}
          options={[
            {
              value: "timer",
              label: t("endByTimer"),
              icon: "timer",
              hint: isDesktop ? t("endByTimerHint") : undefined,
            },
            {
              value: "bus",
              label: t("endByBus"),
              icon: "directions-bus",
              hint: isDesktop ? t("endByBusHint") : undefined,
            },
            {
              value: "both",
              label: t("endByBoth"),
              icon: "all-inclusive",
              hint: isDesktop ? t("endByBothHint") : undefined,
            },
          ]}
        />
      </Card>

      <View style={{ flexDirection: "row", alignItems: "stretch", gap: spacing.sm }}>
        {showDuration ? (
          <SettingStepper
            label={t("roundDuration")}
            hint={isDesktop ? t("roundDurationHint") : undefined}
            value={durationSeconds}
            onChange={onChangeDuration}
            min={15}
            max={300}
            step={15}
            disabled={saving}
          />
        ) : null}

        <SettingStepper
          label={t("roundsCount")}
          hint={isDesktop ? t("roundsHint") : undefined}
          value={roundsPerMatch}
          onChange={onChangeRounds}
          min={1}
          max={10}
          step={1}
          disabled={saving}
        />
      </View>

      <Card style={{ gap: spacing.md, borderRadius: radius.xl }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: spacing.sm,
          }}
        >
          <View style={{ gap: 2, flexShrink: 1 }}>
            <AppText variant='titleLg' numberOfLines={2}>
              {t("categoriesTitle")}
            </AppText>
            {isDesktop ? (
              <AppText variant='labelMd' tone='muted'>
                {t("categoriesHint")}
              </AppText>
            ) : null}
          </View>

          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 4,
              borderRadius: radius.full,
              backgroundColor: colors.container,
              flexShrink: 0,
            }}
          >
            <AppText variant='labelMd' numberOfLines={1} style={{ color: colors.accentText }}>
              {t("categoriesSelectedCount", { count: categoryIds.length })}
            </AppText>
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {BUS_CATEGORIES.map((category) => {
            const selected = categoryIds.includes(category.id);

            return (
              <Chip
                key={category.id}
                label={category.label}
                selected={selected}
                icon={selected ? "check" : "add"}
                disabled={saving}
                onPress={() => onToggleCategory(category.id)}
              />
            );
          })}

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
      </Card>
    </View>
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
          {endMode === "bus" ? null : (
            <SettingValue label={t("roundDuration")} value={`${durationSeconds} ${t("secondsShort")}`} />
          )}
          <SettingValue label={t("roundsCount")} value={String(roundsPerMatch)} />
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {BUS_CATEGORIES.filter((category) => categoryIds.includes(category.id)).map((category) => (
            <Chip key={category.id} label={category.label} selected icon='check' />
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

// One of the two number cards under the round-end choice: the label, then the
// value between a minus and a plus. On the web the label sits at the start of
// the card with the stepper at its end; on the phone they stack.
function SettingStepper({
  label,
  hint,
  value,
  onChange,
  min,
  max,
  step,
  disabled,
}: {
  label: string;
  hint?: string;
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  const move = (direction: -1 | 1) => {
    const next = Math.min(max, Math.max(min, value + direction * step));

    if (next !== value) onChange(next);
  };

  const control = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <StepButton
        icon='remove'
        label={t("decrease")}
        onPress={() => move(-1)}
        disabled={disabled || value <= min}
      />
      <AppText variant='headlineLg' align='center'>
        {value}
      </AppText>
      <StepButton
        icon='add'
        label={t("increase")}
        onPress={() => move(1)}
        disabled={disabled || value >= max}
      />
    </View>
  );

  return (
    <Card
      style={{
        flex: 1,
        gap: spacing.sm,
        borderRadius: radius.xl,
        ...(isDesktop
          ? { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }
          : null),
      }}
    >
      <View style={{ gap: 2, flexShrink: 1 }}>
        <AppText variant='labelMd' numberOfLines={1} style={{ color: colors.onSurfaceVariant }}>
          {label}
        </AppText>
        {hint ? (
          <AppText variant='labelSm' numberOfLines={2} style={{ color: colors.onSurfaceVariant }}>
            {hint}
          </AppText>
        ) : null}
      </View>

      <View style={isDesktop ? { width: 150 } : undefined}>{control}</View>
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
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.containerLow,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon name={icon} size={18} />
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
