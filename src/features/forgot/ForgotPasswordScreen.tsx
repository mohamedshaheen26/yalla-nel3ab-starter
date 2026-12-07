import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { AuthCard } from "@/features/auth/AuthCard";
import { AuthField } from "@/features/auth/AuthField";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";

// The password card: ask for the address, send Supabase's recovery mail, then
// swap the form for the sent note, which can be undone to try another address.
export function ForgotPasswordScreen() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function send() {
    setError("");

    if (!email.trim()) {
      setError(t("enterEmail"));
      return;
    }

    try {
      setBusy(true);

      await sendPasswordReset(email.trim());

      setSent(true);
    } catch (e) {
      setError(
        e && typeof e === "object" && "message" in e
          ? String((e as { message?: unknown }).message ?? "") || t("tryAgain")
          : t("tryAgain"),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard
      icon='lock-reset'
      title={t("forgotPassword")}
      subtitle={t("forgotSubtitle")}
      footerText={t("rememberedPassword")}
      footerAction={t("backToSignIn")}
      onFooterAction={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(auth)/login");
      }}
    >
      {sent ? (
        <View
          style={{
            alignItems: "center",
            gap: 12,
            padding: spacing.md,
            borderRadius: radius.lg,
            backgroundColor: colors.secondaryContainer,
          }}
        >
          <Icon name='mark-email-read' size={24} color={colors.onSecondaryContainer} />
          <AppText
            variant='labelLg'
            align='center'
            style={{ color: colors.onSecondaryContainer }}
          >
            {t("resetSent")}
          </AppText>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("sendToAnotherEmail")}
            onPress={() => {
              setSent(false);
              setError("");
            }}
          >
            <AppText
              variant='labelMd'
              style={{ color: colors.onSecondaryContainer, textDecorationLine: "underline" }}
            >
              {t("sendToAnotherEmail")}
            </AppText>
          </Pressable>
        </View>
      ) : (
        <>
          <AuthField
            label={t("email")}
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError("");
            }}
            placeholder={t("emailPlaceholder")}
            icon='mail'
            latin
            email
          />

          <InlineError message={error} />

          <Button label={t("sendResetLink")} loading={busy} onPress={() => void send()} />
        </>
      )}
    </AuthCard>
  );
}
