import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, TextInput, View } from "react-native";

import { ART } from "@/constants/art";
import { useLanguage } from "@/providers/LanguageProvider";
import { fonts, radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button, IconButton } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon, type IconName } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";

import { useCreateRoom } from "./useCreateRoom";

// The create-room screen from the design: pick the game, name the room, keep or
// regenerate its code, then open it. The round rules live in the room itself.
export function CreateRoomScreen() {
  const { t, language, toggleLanguage } = useLanguage();
  const { colors, isDark, toggleScheme } = useTheme();
  const isDesktop = useIsDesktop();
  const {
    roomName,
    setRoomName,
    code,
    changeCode,
    regenerateCode,
    loading,
    error,
    handleCreateRoom,
  } = useCreateRoom();

  const [note, setNote] = useState(false);

  const games: {
    art: number;
    title: string;
    desc: string;
    available: boolean;
  }[] = [
    {
      art: ART.busHero,
      title: t("busComplete"),
      desc: t("busPlayersLine"),
      available: true,
    },
    {
      art: ART.cardLetters,
      title: t("letterChallenge"),
      desc: t("letterChallengeShort"),
      available: false,
    },
    {
      art: ART.cardTrivia,
      title: t("trivia"),
      desc: t("triviaShort"),
      available: false,
    },
    {
      art: ART.cardDraw,
      title: t("drawGuess"),
      desc: t("drawShort"),
      available: false,
    },
  ];

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/games");
  };

  return (
    <Screen scroll edges={["top"]}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
          paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
          paddingVertical: isDesktop ? spacing.md : spacing.sm,
          borderBottomWidth: 1,
          borderBottomColor: colors.outlineVariant,
          backgroundColor: colors.containerLowest,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: isDesktop ? spacing.md : spacing.sm,
            flexShrink: 1,
          }}
        >
          {isDesktop ? (
            <Pressable
              accessibilityRole='button'
              onPress={goBack}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                paddingHorizontal: spacing.md,
                paddingVertical: 6,
                borderRadius: radius.base,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.containerLow,
              }}
            >
              <Icon
                name={language === "ar" ? "arrow-forward" : "arrow-back"}
                size={18}
              />
              <AppText variant='labelLg'>{t("backToGames")}</AppText>
            </Pressable>
          ) : (
            <IconButton
              icon={language === "ar" ? "arrow-forward" : "arrow-back"}
              label={t("backToGames")}
              onPress={goBack}
            />
          )}

          {isDesktop ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                paddingStart: spacing.md,
                borderStartWidth: 1,
                borderStartColor: colors.outlineVariant,
                flexShrink: 1,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radius.md,
                  backgroundColor: colors.primary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name='add-circle' size={24} tone='onPrimary' />
              </View>
              <View style={{ flexShrink: 1 }}>
                <AppText variant='titleLg' numberOfLines={1}>
                  {t("createRoomTitle")}
                </AppText>
                <AppText variant='labelMd' tone='muted' numberOfLines={1}>
                  {t("createRoomHeaderHint")}
                </AppText>
              </View>
            </View>
          ) : (
            <AppText variant='titleMd' numberOfLines={1}>
              {t("createRoomTitle")}
            </AppText>
          )}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <IconButton
            icon={isDark ? "light-mode" : "dark-mode"}
            label={isDark ? t("light") : t("dark")}
            tone='muted'
            onPress={toggleScheme}
          />
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("changeLanguage")}
            onPress={toggleLanguage}
            style={{
              paddingHorizontal: spacing.sm,
              paddingVertical: 4,
              borderRadius: radius.full,
              backgroundColor: colors.containerLow,
            }}
          >
            <AppText variant='labelMd' tone='muted'>
              {language === "ar" ? "EN" : "عربي"}
            </AppText>
          </Pressable>
        </View>
      </View>

      <View
        style={{
          paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
          paddingTop: isDesktop ? spacing.xl : 20,
          paddingBottom: spacing.lg,
          gap: isDesktop ? spacing.xl : 20,
        }}
      >
        <View
          style={{
            flexDirection: isDesktop ? "row" : "column",
            alignItems: "flex-start",
            gap: isDesktop ? spacing.xl : 20,
          }}
        >
          <View style={{ flex: isDesktop ? 7 : undefined, gap: spacing.md, alignSelf: "stretch" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.sm,
              }}
            >
              <AppText variant={isDesktop ? "headlineMd" : "titleMd"}>
                {t("pickGameStep")}
              </AppText>
              <Badge label={t("busComplete")} tone='success' />
            </View>

            <View
              style={
                isDesktop
                  ? { flexDirection: "row", flexWrap: "wrap", gap: spacing.md }
                  : { gap: 10 }
              }
            >
              {games.map((game) => (
                <GameCard
                  key={game.title}
                  art={game.art}
                  title={game.title}
                  desc={game.desc}
                  available={game.available}
                  selected={game.available}
                  isDesktop={isDesktop}
                  onPress={() => setNote(!game.available)}
                />
              ))}
            </View>

            {note ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                  paddingHorizontal: spacing.md,
                  paddingVertical: 12,
                  borderRadius: radius.base,
                  backgroundColor: colors.warningContainer,
                  borderWidth: 1,
                  borderColor: colors.warning,
                }}
              >
                <Icon name='info-outline' size={18} color={colors.onWarningContainer} />
                <AppText variant='labelMd' style={{ flex: 1, color: colors.onWarningContainer }}>
                  {t("comingSoonNote")}
                </AppText>
              </View>
            ) : null}
          </View>

          <View style={{ flex: isDesktop ? 5 : undefined, alignSelf: "stretch" }}>
            <Card style={{ padding: spacing.lg, gap: 20, borderRadius: radius.xl }}>
              <AppText variant='titleLg'>{t("roomDetailsStep")}</AppText>

              <View style={{ gap: spacing.sm }}>
                <AppText variant='labelMd' tone='muted'>
                  {t("roomNameLabel")}
                </AppText>
                <TextInput
                  value={roomName}
                  onChangeText={setRoomName}
                  placeholder={t("roomNameLabel")}
                  placeholderTextColor={colors.onSurfaceVariant}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: colors.outlineVariant,
                    backgroundColor: colors.containerLow,
                    color: colors.onSurface,
                    textAlign: "auto",
                    fontSize: 14,
                    fontFamily: fonts.body,
                  }}
                />
              </View>

              <View style={{ gap: spacing.sm }}>
                <AppText variant='labelMd' tone='muted'>
                  {t("roomCodeLabel")}
                </AppText>
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                  <TextInput
                    value={code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code}
                    onChangeText={changeCode}
                    autoCapitalize='characters'
                    style={{
                      flex: 1,
                      minWidth: 0,
                      paddingVertical: 8,
                      paddingHorizontal: 14,
                      borderRadius: radius.md,
                      borderWidth: 1,
                      borderColor: colors.outlineVariant,
                      backgroundColor: colors.containerLow,
                      color: isDark ? colors.onSurface : colors.primary,
                      textAlign: "center",
                      writingDirection: "ltr",
                      fontSize: 24,
                      letterSpacing: 0.5,
                      fontFamily: "JetBrainsMono_700Bold",
                    }}
                  />
                  <Pressable
                    accessibilityRole='button'
                    accessibilityLabel={t("generateCode")}
                    onPress={regenerateCode}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      borderRadius: radius.md,
                      borderWidth: 1,
                      borderColor: colors.outlineVariant,
                      backgroundColor: colors.containerLowest,
                    }}
                  >
                    <Icon name='refresh' size={18} />
                    <AppText variant='labelMd'>{t("generateCode")}</AppText>
                  </Pressable>
                </View>
              </View>

              <InlineError message={error} />

              <Button
                label={t("saveAndEnterRoom")}
                icon='check-circle'
                loading={loading}
                onPress={handleCreateRoom}
              />
            </Card>
          </View>
        </View>
      </View>
    </Screen>
  );
}

function GameCard({
  art,
  title,
  desc,
  available,
  selected,
  isDesktop,
  onPress,
}: {
  art: number;
  title: string;
  desc: string;
  available: boolean;
  selected?: boolean;
  isDesktop: boolean;
  onPress: () => void;
}) {
  const { t } = useLanguage();
  const { colors, isDark } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{ selected, disabled: !available }}
      onPress={onPress}
      style={{
        flexGrow: 1,
        flexBasis: isDesktop ? "45%" : undefined,
        flexDirection: isDesktop ? "column" : "row",
        alignItems: isDesktop ? "stretch" : "center",
        gap: isDesktop ? 12 : 12,
        padding: isDesktop ? spacing.md : 12,
        borderRadius: radius.lg,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.primary : colors.outlineVariant,
        backgroundColor: colors.containerLowest,
        opacity: available || selected ? 1 : 0.8,
        shadowColor: "#000",
        shadowOpacity: isDark ? 0.4 : 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
      }}
    >
      <View
        style={
          isDesktop
            ? {
                width: "100%",
                aspectRatio: 16 / 9,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                overflow: "hidden",
              }
            : {
                width: 64,
                height: 56,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                overflow: "hidden",
              }
        }
      >
        <Image
          source={art}
          resizeMode='cover'
          style={{ width: "100%", height: "100%" }}
        />
      </View>

      <View style={{ flex: isDesktop ? undefined : 1, gap: 2 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.sm,
          }}
        >
          <AppText variant='titleMd' numberOfLines={1} style={{ flexShrink: 1 }}>
            {title}
          </AppText>
          <Badge
            label={available ? t("gameAvailable") : t("soon")}
            tone={available ? "success" : "muted"}
          />
        </View>
        <AppText variant={isDesktop ? "bodyMd" : "labelMd"} tone='muted'>
          {desc}
        </AppText>
      </View>
    </Pressable>
  );
}
