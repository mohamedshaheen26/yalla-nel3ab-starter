import { router } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";

import { MAX_NAME_LENGTH } from "@/constants/welcome";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { BrandBar } from "@/ui/BrandBar";
import { Button, IconButton, LogoBadge } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";

// The width of the account cards, so the welcome card reads as the same kind of
// object instead of stretching across a wide window.
const CARD_WIDTH = 448;

// The first screen: play as a guest (optionally with a name), or sign in.
export function WelcomeScreen() {
  const { t, language, toggleLanguage } = useLanguage();
  const { isDark, toggleScheme } = useTheme();
  const { signInAsGuest, updateDisplayName } = useAuth();

  const [askingName, setAskingName] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  // The card keeps the width of the account cards on a wide window, and takes
  // the same corner and padding there.
  const cardStyle = {
    width: "100%" as const,
    maxWidth: CARD_WIDTH,
    gap: spacing.md,
    borderRadius: isDesktop ? radius.xl : radius.lg,
    padding: isDesktop ? spacing.xl : spacing.md,
  };

  async function continueAsGuest(displayName?: string) {
    try {
      setBusy(true);
      setError("");

      await signInAsGuest();

      if (displayName) await updateDisplayName(displayName);

      router.replace("/(tabs)");
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "") || t("tryAgain")
          : t("tryAgain"),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      scroll
      edges={["top", "bottom"]}
      contentStyle={{ flexGrow: 1 }}
      bleedTop={isDesktop ? <BrandBar /> : null}
    >
      {isDesktop ? null : (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            padding: spacing.md,
          }}
        >
          <LogoBadge size={44} />

          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
            <IconButton
              icon={isDark ? "dark-mode" : "light-mode"}
              label={t("appearance")}
              onPress={toggleScheme}
              tone='muted'
            />
            <Button
              label={language === "ar" ? "EN" : "عربي"}
              variant='secondary'
              fullWidth={false}
              onPress={toggleLanguage}
              style={{ minWidth: 76, minHeight: 40 }}
            />
          </View>
        </View>
      )}

      <View
        style={{
          paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
          paddingVertical: isDesktop ? 40 : spacing.md,
          gap: spacing.lg,
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={{ width: "100%", maxWidth: CARD_WIDTH, alignItems: "center", gap: spacing.sm }}>
          <AppText variant='displayLg' align='center'>
            {t("appName")}
          </AppText>
          <AppText variant='bodyLg' tone='muted' align='center'>
            {t("tagline")}
          </AppText>
        </View>

        {askingName ? (
          <Card style={cardStyle}>
            <View style={{ gap: 2 }}>
              <AppText variant='titleLg'>{t("whatsYourName")}</AppText>
              <AppText variant='labelMd' tone='muted'>
                {t("nameWillShow")}
              </AppText>
            </View>

            <TextInput
              value={name}
              onChangeText={(value) => {
                setName(value.slice(0, MAX_NAME_LENGTH));
                setError("");
              }}
              placeholder={t("yourName")}
              placeholderTextColor={colors.onSurfaceVariant}
              autoFocus
              style={{
                height: 48,
                paddingHorizontal: spacing.md,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.containerLowest,
                color: colors.onSurface,
                textAlign: "auto",
                fontSize: 16,
              }}
            />

            <InlineError message={error} />

            <Button
              label={t("startPlaying")}
              icon='play-arrow'
              loading={busy}
              onPress={() => {
                const trimmed = name.trim();

                if (!trimmed) {
                  setError(t("enterYourName"));
                  return;
                }

                void continueAsGuest(trimmed);
              }}
            />

            <Button
              label={t("skipName")}
              variant='ghost'
              onPress={() => void continueAsGuest()}
            />
          </Card>
        ) : (
          <Card style={cardStyle}>
            <Button
              label={t("playAsGuest")}
              icon='bolt'
              loading={busy}
              onPress={() => {
                setAskingName(true);
                setError("");
              }}
            />

            <Button
              label={t("loginOrCreate")}
              variant='secondary'
              icon='person'
              onPress={() => router.push("/(auth)/login")}
            />

            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Icon name='info-outline' size={14} tone='muted' />
              <AppText variant='labelSm' tone='muted' style={{ flex: 1 }}>
                {t("guestNote")}
              </AppText>
            </View>

            <InlineError message={error} />
          </Card>
        )}
      </View>
    </Screen>
  );
}
