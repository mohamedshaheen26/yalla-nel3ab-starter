import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { ART } from "@/constants/art";
import { useLanguage } from "@/providers/LanguageProvider";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { Button, LogoBadge } from "@/ui/Button";
import { Badge } from "@/ui/Chip";
import { Card } from "@/ui/Card";
import { Icon, type IconName } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { DesktopNav } from "@/ui/DesktopNav";
import { Screen, Section } from "@/ui/Screen";

export type HomeViewProps = {
  playerName: string;
  avatarKey?: string | null;
  code: string;
  joining: boolean;
  joinError?: string | null;
  onChangeCode: (value: string) => void;
  onJoin: () => void;
  onClearError: () => void;
  onCreateRoom: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  notice?: string | null;
  onDismissNotice: () => void;
};

export function HomeView({
  playerName,
  avatarKey,
  code,
  joining,
  joinError,
  onChangeCode,
  onJoin,
  onClearError,
  onCreateRoom,
  onToggleLanguage,
  onToggleTheme,
  notice,
  onDismissNotice,
}: HomeViewProps) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  return (
    <Screen
      scroll
      contentStyle={{ paddingBottom: spacing.section }}
      bleedTop={
        <TopBar
          playerName={playerName}
          avatarKey={avatarKey}
          languageLabel={language === "ar" ? "EN" : "عربي"}
          onToggleLanguage={onToggleLanguage}
          onToggleTheme={onToggleTheme}
          onCreateRoom={onCreateRoom}
          join={
            isDesktop ? (
              <JoinInline
                code={code}
                joining={joining}
                onChangeCode={onChangeCode}
                onJoin={onJoin}
                onClearError={onClearError}
              />
            ) : null
          }
        />
      }
    >
      <View style={{ paddingHorizontal: spacing.md, gap: spacing.md }}>
        {notice ? (
          <Card style={{ borderColor: colors.primary }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <Icon name='meeting-room' size={16} tone='accent' />
              <AppText variant='labelMd' style={{ flex: 1 }}>
                {notice}
              </AppText>
              <Pressable accessibilityRole='button' onPress={onDismissNotice}>
                <AppText variant='labelSm' tone='primary'>
                  {t("dismiss")}
                </AppText>
              </Pressable>
            </View>
          </Card>
        ) : null}

        {isDesktop ? null : (
          <>
            <JoinRow
              code={code}
              joining={joining}
              onChangeCode={onChangeCode}
              onJoin={onJoin}
              onClearError={onClearError}
            />
            <Button
              label={t("createRoomCta")}
              icon='add-circle'
              onPress={onCreateRoom}
            />
          </>
        )}

        <InlineError message={joinError} />

        <HeroCard onCreateRoom={onCreateRoom} />

        <Section title={t("moreGamesComing")} hint={t("comingSoonInApp")}>
          <View
            style={
              isDesktop
                ? { flexDirection: "row", flexWrap: "wrap", gap: spacing.md }
                : { gap: spacing.md }
            }
          >
            <ComingSoonCard
              art={ART.cardLetters}
              title={t("letterChallenge")}
              desc={t("letterChallengeDesc")}
              icon='text-fields'
            />
            <ComingSoonCard
              art={ART.cardTrivia}
              title={t("trivia")}
              desc={t("triviaDescLong")}
              icon='lightbulb-outline'
            />
            <ComingSoonCard
              art={ART.cardDraw}
              title={t("drawGuess")}
              desc={t("drawDescLong")}
              icon='brush'
            />
          </View>
        </Section>
      </View>
    </Screen>
  );
}

function TopBar({
  playerName,
  avatarKey,
  languageLabel,
  onToggleLanguage,
  onToggleTheme,
  onCreateRoom,
  join,
}: {
  playerName: string;
  avatarKey?: string | null;
  languageLabel: string;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onCreateRoom: () => void;
  join?: ReactNode;
}) {
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();
  const isDesktop = useIsDesktop();
  const { width } = useWindowDimensions();
  // The tagline under the app name and the player's name need real room; below
  // those widths they drop out so the bar still holds on a single line.
  const showTagline = width >= 1240;
  const showPlayerName = !isDesktop || width >= 1120;
  const compact = width < 1120;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: compact ? spacing.sm : 12,
        paddingHorizontal: isDesktop ? spacing.xl : spacing.md,
        paddingVertical: isDesktop ? spacing.md : spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <LogoBadge size={40} />
        <View>
          <AppText variant='titleLg' numberOfLines={1}>
            {t("appName")}
          </AppText>
          {showTagline ? (
            <AppText variant='labelSm' tone='muted' numberOfLines={1}>
              {`${t("tagline")} • ${t("appNameLatin")}`}
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={{ flex: 1, minWidth: spacing.sm }} />

      {isDesktop ? <DesktopNav /> : null}

      {isDesktop ? <View style={{ flex: 1, minWidth: spacing.sm }} /> : null}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: compact ? spacing.sm : 12,
        }}
      >
        {join}
        {isDesktop ? <CreateRoomPill onPress={onCreateRoom} /> : null}

        {/* The phone bar carries the player and nothing else; the theme and the
            language switches live on the desktop bar. */}
        {isDesktop ? (
          <HeaderCircle
            icon={isDark ? "light-mode" : "dark-mode"}
            label='theme'
            onPress={onToggleTheme}
          />
        ) : null}

        {isDesktop ? <LangCircle label={languageLabel} onPress={onToggleLanguage} /> : null}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            ...(isDesktop
              ? null
              : {
                  paddingHorizontal: spacing.sm,
                  paddingVertical: 4,
                  borderRadius: radius.full,
                  backgroundColor: colors.container,
                }),
          }}
        >
          <Avatar avatarKey={avatarKey} size={isDesktop ? 40 : 28} />
          {showPlayerName ? (
            <AppText variant='labelMd' numberOfLines={1} style={{ maxWidth: 90 }}>
              {playerName}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

// A round icon button in the bar, on the bar's own surface.
function HeaderCircle({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 40,
        height: 40,
        borderRadius: radius.full,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.container,
      }}
    >
      <Icon name={icon} size={20} />
    </Pressable>
  );
}

// The language switch: the language you would switch to, inside a ring.
function LangCircle({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 40,
        height: 40,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AppText variant='labelMd'>{label}</AppText>
    </Pressable>
  );
}

// The header version of the join controls: the code field and its button on one
// line, the way the reference draws them in the top bar.
function JoinInline({
  code,
  joining,
  onChangeCode,
  onJoin,
  onClearError,
}: {
  code: string;
  joining: boolean;
  onChangeCode: (value: string) => void;
  onJoin: () => void;
  onClearError: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          width: width < 1120 ? 124 : 140,
          height: 40,
          borderRadius: radius.full,
          borderWidth: 1,
          borderColor: focused ? colors.primary : colors.outlineVariant,
          backgroundColor: colors.containerLow,
        }}
      >
        <TextInput
          value={code}
          onChangeText={onChangeCode}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onClearError();
          }}
          placeholder='JMA - 482'
          placeholderTextColor={colors.onSurfaceVariant}
          autoCapitalize='characters'
          autoCorrect={false}
          maxLength={6}
          style={{
            width: "100%",
            color: colors.onSurface,
            textAlign: "center",
            fontFamily: "JetBrainsMono_600SemiBold",
            fontSize: 13,
            letterSpacing: 1,
            paddingVertical: 0,
          }}
        />
      </View>

      <Pressable
        accessibilityRole='button'
        accessibilityLabel={t("join")}
        onPress={joining ? undefined : onJoin}
        disabled={joining}
        style={{
          height: 40,
          paddingHorizontal: spacing.md,
          borderRadius: radius.full,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
          backgroundColor: colors.containerLowest,
          alignItems: "center",
          justifyContent: "center",
          opacity: joining ? 0.6 : 1,
        }}
      >
        {joining ? (
          <ActivityIndicator size='small' color={colors.accentText} />
        ) : (
          <AppText variant='labelLg' tone='accent' numberOfLines={1}>
            {t("join")}
          </AppText>
        )}
      </Pressable>
    </View>
  );
}

// The header's own way into a new room, next to the join field.
function CreateRoomPill({ onPress }: { onPress: () => void }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={t("createRoomCta")}
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        height: 40,
        paddingHorizontal: spacing.md,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
      }}
    >
      <AppText variant='labelLg' tone='onPrimary' numberOfLines={1}>
        {t("createRoomCta")}
      </AppText>
      <Icon name='add-circle' size={18} tone='onPrimary' />
    </Pressable>
  );
}

function JoinRow({
  code,
  joining,
  onChangeCode,
  onJoin,
  onClearError,
}: {
  code: string;
  joining: boolean;
  onChangeCode: (value: string) => void;
  onJoin: () => void;
  onClearError: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant='labelMd' tone='muted'>
        {t("roomCode")}
      </AppText>

      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            paddingHorizontal: spacing.md,
            height: 48,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: focused ? colors.primary : colors.outlineVariant,
            backgroundColor: colors.containerLowest,
          }}
        >
          <Icon name='pin' size={18} tone='muted' />
          <TextInput
            value={code}
            onChangeText={onChangeCode}
            onFocus={() => setFocused(true)}
            // Leaving the field drops a failure from the last attempt, so it
            // cannot be carried onto the next screen.
            onBlur={() => {
              setFocused(false);
              onClearError();
            }}
            placeholder='JMA-482'
            placeholderTextColor={colors.onSurfaceVariant}
            autoCapitalize='characters'
            autoCorrect={false}
            maxLength={6}
            style={{
              flex: 1,
              height: "100%",
              color: colors.onSurface,
              textAlign: "auto",
              fontSize: 16,
              letterSpacing: 2,
            }}
          />
        </View>

        <Button
          label={joining ? t("joining") : t("join")}
          onPress={onJoin}
          loading={joining}
          fullWidth={false}
          style={{ minWidth: 104 }}
        />
      </View>
    </View>
  );
}

function HeroCard({ onCreateRoom }: { onCreateRoom: () => void }) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <Card
        padded={false}
        raised
        style={{ overflow: "hidden", flexDirection: "row", alignItems: "stretch" }}
      >
        <Image
          source={ART.busHero}
          style={{ flex: 1, minHeight: 320 }}
          resizeMode='cover'
          accessibilityLabel={t("busComplete")}
        />

        <View style={{ flex: 1, padding: spacing.xl, gap: spacing.md, justifyContent: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Badge label={t("firstGameAvailable")} tone='success' />
            <AppText variant='labelMd' tone='muted'>
              {t("playersOnline")}
            </AppText>
          </View>

          <AppText variant='headline'>{t("busComplete")}</AppText>

          <AppText variant='bodyMd' tone='muted'>
            {t("busHeroDesc")}
          </AppText>

          <Button
            label={t("startRoomWithFriends")}
            icon='play-arrow'
            onPress={onCreateRoom}
            fullWidth={false}
            style={{ marginTop: spacing.xs, minWidth: 220 }}
          />
        </View>
      </Card>
    );
  }

  return (
    <Card padded={false} raised style={{ overflow: "hidden" }}>
      <Image
        source={ART.busHero}
        style={{ width: "100%", aspectRatio: 512 / 286 }}
        resizeMode='cover'
        accessibilityLabel={t("busComplete")}
      />

      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Badge label={t("firstGameAvailable")} tone='success' />
          <AppText variant='labelMd' tone='muted'>
            {t("playersOnline")}
          </AppText>
        </View>

        <AppText variant='headline'>{t("busComplete")}</AppText>

        <AppText variant='bodyMd' tone='muted'>
          {t("busHeroDesc")}
        </AppText>

        <Button
          label={t("startRoomWithFriends")}
          icon='play-arrow'
          onPress={onCreateRoom}
          style={{ marginTop: spacing.xs }}
        />
      </View>
    </Card>
  );
}

function ComingSoonCard({
  art,
  title,
  desc,
  icon,
}: {
  art: number;
  title: string;
  desc: string;
  icon: IconName;
}) {
  const { t } = useLanguage();

  return (
    <Card padded={false} style={{ overflow: "hidden", flex: 1, minWidth: 280 }}>
      <Image source={art} style={{ width: "100%", aspectRatio: 512 / 382 }} resizeMode='cover' />
      <View style={{ padding: spacing.md, gap: spacing.xs }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Badge label={t("soon")} tone='muted' />
          <Icon name={icon} size={18} tone='muted' />
        </View>
        <AppText variant='titleMd'>{title}</AppText>
        <AppText variant='bodyMd' tone='muted'>
          {desc}
        </AppText>
      </View>
    </Card>
  );
}
