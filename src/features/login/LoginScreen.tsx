import { router } from "expo-router";
import { TextInput, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import { useCredentialsForm } from "./useCredentialsForm";

export function LoginScreen() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const { email, password, busy, error, notice, setEmail, setPassword, submit } =
    useCredentialsForm();

  const inputStyle = {
    height: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.containerLowest,
    color: colors.onSurface,
    textAlign: "right" as const,
    fontSize: 16,
  };

  return (
    <Screen scroll edges={["top"]}>
      <ScreenHeader title={t("account")} onBack={() => router.back()} />

      <View style={{ padding: spacing.md, gap: spacing.md }}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant='titleLg'>{t("welcomeBack")}</AppText>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={t("email")}
            placeholderTextColor={colors.onSurfaceVariant}
            autoCapitalize='none'
            keyboardType='email-address'
            style={inputStyle}
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder={t("password")}
            placeholderTextColor={colors.onSurfaceVariant}
            secureTextEntry
            style={inputStyle}
          />

          <InlineError message={error} />

          {notice ? (
            <AppText variant='labelMd' tone='success'>
              {notice}
            </AppText>
          ) : null}

          <Button label={t("login")} loading={busy} onPress={() => void submit("login")} />
          <Button
            label={t("createAccount")}
            variant='secondary'
            onPress={() => void submit("signup")}
          />
        </Card>
      </View>
    </Screen>
  );
}
