import { useState } from "react";
import { Pressable, View } from "react-native";

import { BUS_CATEGORIES } from "@/constants/busCategories";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge, Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen, Section } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";
import { Segmented } from "@/ui/Segmented";
import type { BusCategoryId } from "@/types/bus";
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
  categoryIds: BusCategoryId[];
  settingsSaving: boolean;
  linkCopied: boolean;
  onChangeEndMode: (mode: RoundEndMode) => void;
  onToggleCategory: (id: BusCategoryId) => void;
  onToggleReady: () => void;
  onStartGame: () => void;
  onStartNextRound: () => void;
  onLeave: () => void;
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
  categoryIds,
  settingsSaving,
  linkCopied,
  onChangeEndMode,
  onToggleCategory,
  onToggleReady,
  onStartGame,
  onStartNextRound,
  onLeave,
  onKick,
  onRefresh,
  onCopyLink,
  onBackHome,
}: RoomViewProps) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  if (!room) {
    return (
      <Screen scroll edges={["top"]}>
        <ScreenHeader title={t("roomTitle")} onBack={onBackHome} />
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
    );
  }

  const playing = room.status === "playing";

  return (
    <Screen scroll edges={["top"]}>
      <ScreenHeader
        title={t("roomTitle")}
        subtitle={isHost ? t("roomSubtitle") : t("playerRoomSubtitle")}
        onBack={onLeave}
        actions={<IconButton icon='refresh' label={t("retry")} onPress={onRefresh} />}
      />

      <View style={{ padding: spacing.md, gap: spacing.lg }}>
        {kicked ? (
          <Card style={{ gap: spacing.sm }}>
            <AppText variant='titleMd'>{error || "تم إخراجك من الغرفة"}</AppText>
            <Button label={t("back")} variant='secondary' onPress={onBackHome} />
          </Card>
        ) : null}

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

        {isHost ? (
          <HostSettings
            endMode={endMode}
            categoryIds={categoryIds}
            saving={settingsSaving}
            onChangeEndMode={onChangeEndMode}
            onToggleCategory={onToggleCategory}
          />
        ) : (
          <PlayerSettings endMode={endMode} categoryIds={categoryIds} />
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
          onPress={onLeave}
          style={{
            flexDirection: "row-reverse",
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
    </Screen>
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
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}>
        <Icon name='share' size={18} tone='accent' />
        <AppText variant='titleMd'>{t("inviteFriends")}</AppText>
      </View>
      <AppText variant='bodyMd' tone='muted'>
        {t("inviteHint")}
      </AppText>

      <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            paddingVertical: spacing.sm,
            borderRadius: radius.md,
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: colors.outlineVariant,
            backgroundColor: colors.containerLow,
          }}
        >
          <AppText variant='monoLg' align='center' style={{ letterSpacing: 6 }}>
            {room.code}
          </AppText>
        </View>
        <Button
          label={linkCopied ? t("linkCopied") : t("copyLink")}
          variant='secondary'
          icon={linkCopied ? "check" : "content-copy"}
          fullWidth={false}
          onPress={onCopyLink}
          style={{ minWidth: 132 }}
        />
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
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.md,
        padding: spacing.md,
        borderTopWidth: showDivider ? 1 : 0,
        borderTopColor: colors.outlineVariant,
      }}
    >
      <Avatar size={40} />

      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant='titleMd' numberOfLines={1}>
          {player.display_name}
          {isYou ? ` ${t("you")}` : ""}
        </AppText>
        {player.is_host ? (
          <AppText variant='labelSm' tone='muted'>
            {t("host")}
          </AppText>
        ) : null}
      </View>

      {player.is_ready ? (
        <Badge label={t("ready")} tone='success' />
      ) : (
        <Badge label={t("gettingReady")} tone='muted' />
      )}

      {canKick ? <IconButton icon='person-remove' label='kick' onPress={onKick} tone='muted' /> : null}
    </View>
  );
}

function HostSettings({
  endMode,
  categoryIds,
  saving,
  onChangeEndMode,
  onToggleCategory,
}: {
  endMode: RoundEndMode;
  categoryIds: BusCategoryId[];
  saving: boolean;
  onChangeEndMode: (mode: RoundEndMode) => void;
  onToggleCategory: (id: BusCategoryId) => void;
}) {
  const { t } = useLanguage();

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

        <View
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.sm,
            paddingTop: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: "transparent",
          }}
        >
          <View style={{ gap: 2, flexShrink: 1 }}>
            <AppText variant='bodyMd'>{t("roundDuration")}</AppText>
            <AppText variant='labelSm' tone='muted'>
              {t("roundDurationFixed")}
            </AppText>
          </View>
          <Badge label='60' tone='primary' />
        </View>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant='labelMd' tone='muted'>
          {t("categoriesTitle")}
        </AppText>
        <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
          {BUS_CATEGORIES.map((category) => (
            <Chip
              key={category.id}
              label={category.label}
              selected={categoryIds.includes(category.id)}
              disabled={saving}
              onPress={() => onToggleCategory(category.id)}
            />
          ))}
        </View>
        <AppText variant='labelSm' tone='muted'>
          {t("categoriesSelectedCount", { count: categoryIds.length })}
        </AppText>
      </Card>
    </Section>
  );
}

function PlayerSettings({
  endMode,
  categoryIds,
}: {
  endMode: RoundEndMode;
  categoryIds: BusCategoryId[];
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Section title={t("hostSettings")}>
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs }}>
          <Icon name='lock' size={16} tone='muted' />
          <AppText variant='labelMd' tone='muted'>
            {t("roundEndMode")}
          </AppText>
        </View>
        <AppText variant='titleMd'>
          {endMode === "timer" ? t("endByTimer") : endMode === "bus" ? t("endByBus") : t("endByBoth")}
        </AppText>

        <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
          {BUS_CATEGORIES.filter((category) => categoryIds.includes(category.id)).map((category) => (
            <Chip key={category.id} label={category.label} selected />
          ))}
        </View>

        <AppText variant='labelSm' tone='muted' style={{ color: colors.onSurfaceVariant }}>
          {t("categoriesLockedHint")}
        </AppText>
      </Card>
    </Section>
  );
}
