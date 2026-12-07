import { router } from "expo-router";
import { Pressable } from "react-native";

import { AuthCard } from "@/features/auth/AuthCard";
import { AuthField } from "@/features/auth/AuthField";
import { useLanguage } from "@/providers/LanguageProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { InlineError } from "@/ui/InlineError";

import { useCredentialsForm } from "./useCredentialsForm";

// The sign-in card from the design: the address and the password, then Google,
// then the quick way in as a guest, and the way to a new account at the foot.
export function LoginScreen() {
  const { t } = useLanguage();
  const { email, password, busy, error, notice, setEmail, setPassword, submit } =
    useCredentialsForm();

  return (
    <AuthCard
      icon='login'
      title={t("loginTitle")}
      subtitle={t("loginSubtitle")}
      onGoogle={() => void submit("google")}
      onGuest={() => void submit("guest")}
      footerText={t("noAccountYet")}
      footerAction={t("createAccountLink")}
      onFooterAction={() => router.push("/(auth)/signup")}
    >
      <AuthField
        label={t("emailOrUsername")}
        value={email}
        onChangeText={setEmail}
        placeholder={t("emailPlaceholder")}
        icon='mail'
        latin
        email
      />

      <AuthField
        label={t("password")}
        value={password}
        onChangeText={setPassword}
        placeholder='••••••••'
        icon='lock'
        latin
        secure
        labelAccessory={
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("forgotPassword")}
            onPress={() => router.push("/(auth)/forgot")}
          >
            <AppText variant='labelMd' tone='accent'>
              {t("forgotPassword")}
            </AppText>
          </Pressable>
        }
      />

      <InlineError message={error} />

      {notice ? (
        <AppText variant='labelMd' tone='success'>
          {notice}
        </AppText>
      ) : null}

      <Button label={t("signIn")} loading={busy} onPress={() => void submit("login")} />
    </AuthCard>
  );
}
