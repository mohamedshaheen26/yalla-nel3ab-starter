import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import type { RecentMatch, ProfileStats } from "@/services/profile";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Avatar, AVATARS } from "@/ui/Avatar";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon, type IconName } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen, Section } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

export type ProfileViewProps = {
  playerName: string;
  playerTag: string;
  isGuest: boolean;
  avatarKey: string | null;
  draftName: string;
  saving: boolean;
  error?: string | null;
  savedNotice?: string | null;
  stats: ProfileStats | null;
  matches: RecentMatch[];
  matchesLoading: boolean;
  isDark: boolean;
  languageLabel: string;
  onChangeName: (value: string) => void;
  onSaveName: () => void;
  onClearError: () => void;
  onPickAvatar: (key: (typeof AVATARS)[number]["key"]) => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onSignOut: () => void;
  onOpenMatch: (match: RecentMatch) => void;
};

export function ProfileView({
  playerName,
  playerTag,
  avatarKey,
  draftName,
  saving,
  error,
  savedNotice,
  stats,
  matches,
  matchesLoading,
  isDark,
  languageLabel,
  onChangeName,
  onSaveName,
  onClearError,
  onPickAvatar,
  onToggleTheme,
  onToggleLanguage,
  onSignOut,
  onOpenMatch,
}: ProfileViewProps) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  // The level is derived from points, never stored: every 400 points is one
  // level, starting at 1. Change the 400 here and the whole app follows.
  const level = 1 + Math.floor((stats?.points ?? 0) / 400);

  return (
    <Screen scroll edges={["top"]}>
      <ScreenHeader
        title={t("profile")}
        subtitle={t("profileSubtitle")}
        actions={
          <>
            <Pressable accessibilityRole='button' accessibilityLabel={t("changeLanguage")} onPress={onToggleLanguage}>
              <AppText variant='labelMd' tone='muted'>
                {languageLabel}
              </AppText>
            </Pressable>
            <IconButton icon='dark-mode' label={t("appearance")} onPress={onToggleTheme} tone='muted' />
          </>
        }
      />

      <View style={{ padding: spacing.md, gap: spacing.lg }}>
        <Card style={{ gap: spacing.md }}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.md }}>
            <Avatar avatarKey={avatarKey} size={72} emphasis />

            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs }}>
                <AppText variant='titleLg' numberOfLines={1}>
                  {playerName}
                </AppText>
                <View
                  style={{
                    paddingHorizontal: spacing.sm,
                    paddingVertical: 2,
                    borderRadius: radius.full,
                    backgroundColor: colors.primary,
                  }}
                >
                  <AppText variant='labelSm' style={{ color: colors.onPrimary, writingDirection: "ltr" }}>
                    #{playerTag}
                  </AppText>
                </View>
              </View>

              <AppText variant='labelSm' tone='muted'>
                {t("levelLabel", { level: level })}</AppText>
            </View>
          </View>

          <AppText variant='labelMd' tone='muted'>
            {t("yourName")}
          </AppText>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}>
            <TextInput
              value={draftName}
              onChangeText={onChangeName}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false);
                onClearError();
              }}
              placeholder={t("yourName")}
              placeholderTextColor={colors.onSurfaceVariant}
              style={{
                flex: 1,
                height: 48,
                paddingHorizontal: spacing.md,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: focused ? colors.primary : colors.outlineVariant,
                backgroundColor: colors.containerLowest,
                color: colors.onSurface,
                textAlign: "right",
                fontSize: 16,
              }}
            />
            <Button
              label={t("save")}
              onPress={onSaveName}
              loading={saving}
              fullWidth={false}
              style={{ minWidth: 96 }}
            />
          </View>

          <InlineError message={error} />
          {savedNotice ? (
            <AppText variant='labelMd' tone='success'>
              {savedNotice}
            </AppText>
          ) : null}
        </Card>

        <Card style={{ gap: spacing.md }}>
          <AppText variant='labelMd' tone='muted'>
            {t("chooseAvatar")}
          </AppText>
          <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", gap: spacing.sm }}>
            {AVATARS.map((avatar) => {
              const selected = avatar.key === avatarKey;

              return (
                <Pressable
                  key={avatar.key}
                  accessibilityRole='button'
                  accessibilityLabel={avatar.label}
                  accessibilityState={{ selected }}
                  onPress={() => onPickAvatar(avatar.key)}
                  style={{
                    borderRadius: radius.full,
                    padding: 2,
                    borderWidth: 2,
                    borderColor: selected ? colors.primary : "transparent",
                  }}
                >
                  <Avatar avatarKey={avatar.key} size={56} />
                </Pressable>
              );
            })}
          </View>
        </Card>

        <View style={{ flexDirection: "row-reverse", gap: spacing.sm }}>
          <StatCard value={stats ? String(stats.points) : "—"} label={t("pointsLabel")} />
          <StatCard
            value={stats?.wins === null || stats === null ? "—" : String(stats.wins)}
            label={t("wins")}
          />
          <StatCard value={stats ? String(stats.matches) : "—"} label={t("matches")} />
        </View>

        <Card style={{ gap: spacing.xs }}>
          <AppText variant='titleMd' style={{ marginBottom: spacing.xs }}>
            {t("appSettings")}
          </AppText>
          <SettingRow
            icon='dark-mode'
            label={t("appearance")}
            value={isDark ? t("dark") : t("light")}
            onPress={onToggleTheme}
          />
          <SettingRow
            icon='translate'
            label={t("appLanguage")}
            value={languageLabel}
            onPress={onToggleLanguage}
          />
        </Card>

        <Section title={t("recentMatches")} hint={matches.length === 0 && !matchesLoading ? t("noMatchesHint") : undefined}>
          {matchesLoading ? (
            <AppText variant='bodyMd' tone='muted'>
              {t("loadingResults")}
            </AppText>
          ) : matches.length === 0 ? (
            <Card style={{ alignItems: "center", gap: spacing.xs }}>
              <Icon name='history' size={28} tone='muted' />
              <AppText variant='titleMd' align='center'>
                {t("noMatches")}
              </AppText>
            </Card>
          ) : (
            matches.map((match) => (
              <Card key={match.id} padded={false}>
                <Pressable
                  accessibilityRole='button'
                  onPress={() => onOpenMatch(match)}
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    gap: spacing.md,
                    padding: spacing.md,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: radius.md,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: colors.container,
                    }}
                  >
                    <Icon name='directions-bus' size={20} tone='accent' />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant='titleMd'>{t("busComplete")}</AppText>
                    <AppText variant='labelSm' tone='muted'>
                      {formatDate(match.createdAt)} • {match.code}
                    </AppText>
                  </View>
                  {typeof match.score === "number" ? (
                    <View
                      style={{
                        paddingHorizontal: spacing.sm,
                        paddingVertical: 2,
                        borderRadius: radius.full,
                        backgroundColor: colors.primary,
                      }}
                    >
                      <AppText variant='monoMd' style={{ color: colors.onPrimary }}>
                        {match.score}
                      </AppText>
                    </View>
                  ) : (
                    <Badge
                      label={match.status === "finished" ? t("matchEnded") : t("ready")}
                      tone={match.status === "finished" ? "muted" : "success"}
                    />
                  )}
                </Pressable>
              </Card>
            ))
          )}
        </Section>

        <Button label={t("signOut")} variant='secondary' icon='logout' onPress={onSignOut} />
      </View>
    </Screen>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  const { colors } = useTheme();

  return (
    <Card style={{ flex: 1, alignItems: "center", gap: 2 }}>
      <AppText variant='headlineMd' align='center' style={{ color: colors.primary }}>
        {value}
      </AppText>
      <AppText variant='labelSm' align='center' tone='muted'>
        {label}
      </AppText>
    </Card>
  );
}

function SettingRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      onPress={onPress}
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.sm,
        paddingVertical: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.outlineVariant,
      }}
    >
      <Icon name={icon} size={18} tone='muted' />
      <AppText variant='bodyMd' style={{ flex: 1 }}>
        {label}
      </AppText>
      <View
        style={{
          paddingHorizontal: spacing.sm,
          paddingVertical: 2,
          borderRadius: radius.full,
          backgroundColor: colors.containerLow,
        }}
      >
        <AppText variant='labelSm' tone='primary'>
          {value}
        </AppText>
      </View>
    </Pressable>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" });
}
