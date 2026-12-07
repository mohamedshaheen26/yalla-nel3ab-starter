import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const MAX_NAME_LENGTH = 20;

export default function WelcomeScreen() {
  const { signInAsGuest, updateDisplayName } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [askingName, setAskingName] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function continueAsGuest(displayName?: string) {
    try {
      setBusy(true);
      setError("");

      await signInAsGuest();

      if (displayName) {
        await updateDisplayName(displayName);
      }

      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("tryAgain"));
    } finally {
      setBusy(false);
    }
  }

  function handleStart() {
    const trimmed = name.trim();

    if (!trimmed) {
      setError(t("enterYourName"));
      return;
    }

    void continueAsGuest(trimmed);
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={toggleLanguage} style={styles.lang}>
        <Text style={styles.langText}>{language === "ar" ? "EN" : "عربي"}</Text>
      </Pressable>
      <View style={styles.hero}>
        <MaterialCommunityIcons
          name='gamepad-variant'
          size={64}
          color={colors.primary}
          style={styles.logo}
        />
        <Text style={styles.title}>{t("appName")}</Text>
        <Text style={styles.subtitle}>{t("tagline")}</Text>
      </View>
      {askingName ? (
        <View style={styles.actions}>
          <Text style={styles.nameTitle}>{t("whatsYourName")}</Text>
          <Text style={styles.nameHint}>{t("nameWillShow")}</Text>

          <TextInput
            value={name}
            onChangeText={(value) => {
              setName(value.slice(0, MAX_NAME_LENGTH));
              setError("");
            }}
            placeholder={t("yourName")}
            placeholderTextColor={colors.muted}
            style={[styles.nameInput, error !== "" && styles.nameInputError]}
            maxLength={MAX_NAME_LENGTH}
            autoFocus
            returnKeyType='go'
            onSubmitEditing={handleStart}
          />

          {error !== "" && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={styles.primaryButton}
            onPress={handleStart}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color='#fff' />
            ) : (
              <Text style={styles.primaryText}>{t("startPlaying")}</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => void continueAsGuest()}
            disabled={busy}
          >
            <Text style={styles.secondaryText}>{t("skipName")}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.actions}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => {
              setAskingName(true);
              setError("");
            }}
            disabled={busy}
          >
            <Text style={styles.primaryText}>{t("playAsGuest")}</Text>
          </Pressable>
          <Link href='/(auth)/login' asChild>
            <Pressable style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>{t("loginOrCreate")}</Text>
            </Pressable>
          </Link>
          <Text style={styles.note}>{t("guestNote")}</Text>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    justifyContent: "center",
  },
  lang: {
    position: "absolute",
    top: 58,
    right: 24,
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  langText: { color: colors.text, fontWeight: "700" },
  hero: { alignItems: "center", marginBottom: 64 },
  logo: { marginBottom: 12 },
  title: { color: colors.text, fontSize: 36, fontWeight: "900" },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    marginTop: 10,
    textAlign: "center",
  },
  actions: { gap: 14 },
  nameTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
  },
  nameHint: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
    marginTop: -6,
  },
  nameInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    color: colors.text,
    fontSize: 17,
    textAlign: "center",
  },
  nameInputError: {
    borderColor: "#f87171",
  },
  error: {
    color: "#f87171",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 17 },
  secondaryButton: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 17,
    alignItems: "center",
  },
  secondaryText: { color: colors.text, fontWeight: "700", fontSize: 16 },
  note: {
    color: colors.muted,
    textAlign: "center",
    fontSize: 12,
    marginTop: 8,
  },
});
