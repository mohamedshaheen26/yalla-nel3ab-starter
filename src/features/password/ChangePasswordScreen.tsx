import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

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

// The card from the design: the current password, the new one twice, then the
// note once it is saved. It is also where the recovery mail lands, and there the
// current password is the one thing the player cannot know, so that field is
// left out when a recovery link brought them here.
function readRecoveryTokens() {
  if (typeof window === "undefined") return null;

  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return null;

  const params = new URLSearchParams(hash);
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");

  if (!accessToken || !refreshToken) return null;

  return { accessToken, refreshToken };
}

export function ChangePasswordScreen() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const { session, loading, restoreSession, changePassword, signIn } = useAuth();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const tokens = readRecoveryTokens();

    if (!tokens) {
      setChecked(true);
      return;
    }

    setRecovery(true);
    void restoreSession(tokens.accessToken, tokens.refreshToken)
      .then(() => {
        // The tokens sit in the address bar; drop them so a refresh does not
        // replay a link that has already been used.
        window.history.replaceState({}, "", window.location.pathname);
      })
      .catch(() => setError(t("linkExpired")))
      .finally(() => setChecked(true));
    // Runs once, for the link this page was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    setError("");

    if (!recovery && !current) {
      setError(t("enterCurrentPassword"));
      return;
    }

    if (next.length < 6) {
      setError(t("passwordTooShort"));
      return;
    }

    if (next !== confirm) {
      setError(t("passwordMismatch"));
      return;
    }

    try {
      setBusy(true);

      // Supabase does not ask for the old password, so the card checks it the
      // only way it can: by signing in with it first. A recovery link has no
      // old password to check.
      if (!recovery && session?.user.email) {
        try {
          await signIn(session.user.email, current);
        } catch {
          setError(t("currentPasswordWrong"));
          return;
        }
      }

      await changePassword(next);

      setSaved(true);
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
      icon='key'
      title={t("changePasswordTitle")}
      subtitle={t("changePasswordSubtitle")}
      footerText=''
      footerAction={t("backToAccount")}
      onFooterAction={() => router.replace("/profile")}
    >
      {saved ? (
        <View
          style={{
            alignItems: "center",
            gap: 12,
            padding: spacing.md,
            borderRadius: radius.lg,
            backgroundColor: colors.secondaryContainer,
          }}
        >
          <Icon name='check-circle' size={24} color={colors.onSecondaryContainer} />
          <AppText variant='labelLg' align='center' style={{ color: colors.onSecondaryContainer }}>
            {t("passwordChanged")}
          </AppText>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("backToAccount")}
            onPress={() => router.replace("/profile")}
          >
            <AppText
              variant='labelMd'
              style={{ color: colors.onSecondaryContainer, textDecorationLine: "underline" }}
            >
              {t("backToAccount")}
            </AppText>
          </Pressable>
        </View>
      ) : loading || !checked ? (
        <View style={{ alignItems: "center", paddingVertical: spacing.lg }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : !session ? (
        <View style={{ gap: spacing.md }}>
          <InlineError message={error || t("linkExpired")} />
          <Button
            label={t("requestNewLink")}
            onPress={() => router.replace("/(auth)/forgot")}
          />
        </View>
      ) : (
        <>
          {recovery ? null : (
            <AuthField
              label={t("currentPassword")}
              value={current}
              onChangeText={(value) => {
                setCurrent(value);
                setError("");
              }}
              placeholder='••••••••'
              icon='lock'
              latin
              secure
            />
          )}

          <AuthField
            label={t("newPassword")}
            value={next}
            onChangeText={(value) => {
              setNext(value);
              setError("");
            }}
            placeholder='••••••••'
            icon='lock-reset'
            latin
            secure
          />

          <AuthField
            label={t("confirmNewPassword")}
            value={confirm}
            onChangeText={(value) => {
              setConfirm(value);
              setError("");
            }}
            placeholder='••••••••'
            icon='lock-reset'
            latin
            secure
          />

          <InlineError message={error} />

          <Button label={t("saveNewPassword")} loading={busy} onPress={() => void save()} />
        </>
      )}
    </AuthCard>
  );
}
