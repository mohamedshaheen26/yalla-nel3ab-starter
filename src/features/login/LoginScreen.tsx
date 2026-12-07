import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { BrandBar } from "@/ui/BrandBar";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";

import { useCredentialsForm } from "./useCredentialsForm";

// The sign-in card from the design: one centred card under the brand bar, with
// the address and password, then Google, then the quick way in as a guest, and
// the way to a new account at the foot.
export function LoginScreen() {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const { email, password, busy, error, notice, setEmail, setPassword, submit } =
    useCredentialsForm();
  const [showPassword, setShowPassword] = useState(false);

  const fieldHeight = isDesktop ? 48 : 44;
  // The design puts the field's icon on the reading start side, so it sits on
  // the right in Arabic and on the left in English.
  const startSide = language === "ar" ? { right: 12 } : { left: 12 };
  const endSide = language === "ar" ? { left: 10 } : { right: 10 };

  const fieldStyle = {
    height: fieldHeight,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.containerLow,
    color: colors.onSurface,
    fontSize: 16,
    // The address and the password are Latin: the caret starts on the left even
    // when the form around them reads right to left.
    textAlign: "left" as const,
  };

  return (
    <Screen scroll bleedTop={<BrandBar />} contentStyle={{ flexGrow: 1 }}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
          paddingVertical: isDesktop ? 40 : spacing.lg,
        }}
      >
        <Card
          style={{
            width: "100%",
            maxWidth: 448,
            // The design's card is rounded-xl, which this design system sets to 28.
            borderRadius: radius.xl,
            padding: isDesktop ? spacing.xl : 20,
            gap: isDesktop ? spacing.lg : 20,
          }}
        >
          <View style={{ alignItems: "center", gap: spacing.sm }}>
            <View
              style={{
                width: isDesktop ? 48 : 44,
                height: isDesktop ? 48 : 44,
                borderRadius: radius.lg,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name='login' size={isDesktop ? 24 : 22} tone='onPrimary' />
            </View>

            <AppText variant={isDesktop ? "headlineMd" : "headline"} align='center'>
              {t("loginTitle")}
            </AppText>
            <AppText variant='bodyMd' tone='muted' align='center'>
              {t("loginSubtitle")}
            </AppText>
          </View>

          <View style={{ gap: spacing.md }}>
            <View style={{ gap: 6 }}>
              <AppText variant='labelLg'>{t("emailOrUsername")}</AppText>
              <View style={{ justifyContent: "center" }}>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t("emailPlaceholder")}
                  placeholderTextColor={colors.onSurfaceVariant}
                  autoCapitalize='none'
                  autoCorrect={false}
                  keyboardType='email-address'
                  style={{ ...fieldStyle, paddingStart: 40, paddingEnd: spacing.md }}
                />
                <View style={[{ position: "absolute" }, startSide]} pointerEvents='none'>
                  <Icon name='mail' size={20} tone='muted' />
                </View>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: spacing.sm,
                }}
              >
                <AppText variant='labelLg'>{t("password")}</AppText>
                <Pressable
                  accessibilityRole='button'
                  accessibilityLabel={t("forgotPassword")}
                  onPress={() => void submit("reset")}
                >
                  <AppText variant='labelMd' tone='accent'>
                    {t("forgotPassword")}
                  </AppText>
                </Pressable>
              </View>

              <View style={{ justifyContent: "center" }}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder='••••••••'
                  placeholderTextColor={colors.onSurfaceVariant}
                  autoCapitalize='none'
                  autoCorrect={false}
                  secureTextEntry={!showPassword}
                  style={{ ...fieldStyle, paddingStart: 40, paddingEnd: 44 }}
                />
                <View style={[{ position: "absolute" }, startSide]} pointerEvents='none'>
                  <Icon name='lock' size={20} tone='muted' />
                </View>
                <Pressable
                  accessibilityRole='button'
                  accessibilityLabel={showPassword ? t("hidePassword") : t("showPassword")}
                  onPress={() => setShowPassword((current) => !current)}
                  style={[{ position: "absolute" }, endSide]}
                >
                  <Icon
                    name={showPassword ? "visibility-off" : "visibility"}
                    size={20}
                    tone='muted'
                  />
                </Pressable>
              </View>
            </View>

            <InlineError message={error} />

            {notice ? (
              <AppText variant='labelMd' tone='success'>
                {notice}
              </AppText>
            ) : null}

            <Button label={t("signIn")} loading={busy} onPress={() => void submit("login")} />

            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.outlineVariant }} />
              <AppText variant='labelMd' tone='muted'>
                {t("or")}
              </AppText>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.outlineVariant }} />
            </View>

            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t("googleSignIn")}
              onPress={() => void submit("google")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                minHeight: fieldHeight,
                paddingHorizontal: 20,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.containerLow,
              }}
            >
              <Icon name='account-circle' size={20} tone='primary' />
              <AppText variant='labelLg'>{t("googleSignIn")}</AppText>
            </Pressable>

            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t("playAsGuestQuick")}
              onPress={() => void submit("guest")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                minHeight: 40,
                paddingHorizontal: spacing.md,
                borderRadius: radius.md,
              }}
            >
              <Icon name='sports-esports' size={20} color={colors.secondary} />
              <AppText variant='labelLg' style={{ color: colors.secondary }}>
                {t("playAsGuestQuick")}
              </AppText>
            </Pressable>
          </View>

          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: colors.outlineVariant,
              paddingTop: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 4,
            }}
          >
            <AppText variant='bodyMd' tone='muted'>
              {t("noAccountYet")}
            </AppText>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t("createAccountLink")}
              onPress={() => void submit("signup")}
            >
              <AppText variant='labelLg' tone='accent'>
                {t("createAccountLink")}
              </AppText>
            </Pressable>
          </View>
        </Card>
      </View>
    </Screen>
  );
}
