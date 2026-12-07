import { useState, type ReactNode } from "react";
import { Image, Pressable, TextInput, View } from "react-native";

import { ART } from "@/constants/art";
import { useLanguage } from "@/providers/LanguageProvider";
import { useTheme } from "@/theme/ThemeProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { Button, IconButton, LogoBadge } from "@/ui/Button";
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
    <Screen scroll contentStyle={{ paddingBottom: spacing.section }}>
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
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <LogoBadge />
        <AppText variant='titleLg' numberOfLines={1}>
          {t("appName")}
        </AppText>
      </View>

      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.md,
        }}
      >
        <DesktopNav />
        {join}
        {join ? <CreateRoomPill onPress={onCreateRoom} /> : null}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            paddingHorizontal: spacing.sm,
            paddingVertical: 4,
            borderRadius: radius.full,
            backgroundColor: colors.container,
          }}
        >
          <Avatar avatarKey={avatarKey} size={28} />
          <AppText variant='labelMd' numberOfLines={1} style={{ maxWidth: 90 }}>
            {playerName}
          </AppText>
        </View>

        <Pressable
          accessibilityRole='button'
          accessibilityLabel={languageLabel}
          onPress={onToggleLanguage}
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.outlineVariant,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppText variant='labelMd' tone='muted'>
            {languageLabel}
          </AppText>
        </Pressable>

        <IconButton icon='dark-mode' label='theme' onPress={onToggleTheme} tone='muted' />
      </View>
    </View>
  );
}

// The header version of the join controls: the code field and its button on one
// line, the way the desktop export draws them in the top bar.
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
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.xs,
          paddingHorizontal: spacing.sm,
          width: 196,
          height: 36,
          borderRadius: radius.full,
          borderWidth: 1,
          borderColor: focused ? colors.primary : colors.outlineVariant,
          backgroundColor: colors.container,
        }}
      >
        <Icon name='pin' size={16} tone='muted' />
        <TextInput
          value={code}
          onChangeText={onChangeCode}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onClearError();
          }}
          placeholder='JMA-482'
          placeholderTextColor={colors.onSurfaceVariant}
          autoCapitalize='characters'
          style={{
            width: 148,
            color: colors.onSurface,
            textAlign: "right",
            fontSize: 14,
            paddingVertical: 0,
          }}
        />
      </View>

      <Button label={t("join")} onPress={onJoin} loading={joining} />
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
        height: 36,
        paddingHorizontal: spacing.md,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
      }}
    >
      <Icon name='add-circle' size={18} tone='onPrimary' />
      <AppText variant='labelLg' tone='onPrimary'>
        {t("createRoomCta")}
      </AppText>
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
