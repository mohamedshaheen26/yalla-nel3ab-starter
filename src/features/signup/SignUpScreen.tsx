import { router } from "expo-router";

import { AuthCard } from "@/features/auth/AuthCard";
import { AuthField } from "@/features/auth/AuthField";
import { useLanguage } from "@/providers/LanguageProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { InlineError } from "@/ui/InlineError";

import { useSignUpForm } from "./useSignUpForm";

// The create-account card from the design: the name the friends will see, the
// address, the password twice, then the same two other ways in as the sign-in
// card, and the line back to it.
export function SignUpScreen() {
  const { t } = useLanguage();
  const {
    name,
    email,
    password,
    confirm,
    busy,
    error,
    notice,
    setName,
    setEmail,
    setPassword,
    setConfirm,
    submit,
  } = useSignUpForm();

  return (
    <AuthCard
      icon='person-add'
      title={t("signUpTitle")}
      subtitle={t("signUpSubtitle")}
      onGoogle={() => void submit("google")}
      onGuest={() => void submit("guest")}
      footerText={t("haveAccount")}
      footerAction={t("signInLink")}
      onFooterAction={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(auth)/login");
      }}
    >
      <AuthField
        label={t("playerName")}
        value={name}
        onChangeText={setName}
        placeholder={t("playerNamePlaceholder")}
        icon='person'
      />

      <AuthField
        label={t("email")}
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
      />

      <AuthField
        label={t("confirmPassword")}
        value={confirm}
        onChangeText={setConfirm}
        placeholder='••••••••'
        icon='lock'
        latin
        secure
      />

      <InlineError message={error} />

      {notice ? (
        <AppText variant='labelMd' tone='success'>
          {notice}
        </AppText>
      ) : null}

      <Button label={t("signUp")} loading={busy} onPress={() => void submit("signup")} />
    </AuthCard>
  );
}
