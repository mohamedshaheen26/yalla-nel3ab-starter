import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function WelcomeScreen() {
  const { signInAsGuest } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const [busy, setBusy] = useState(false);

  async function handleGuest() {
    try {
      setBusy(true);
      await signInAsGuest();
      router.replace("/(tabs)");
    } catch (e) {
      Alert.alert(t("error"), e instanceof Error ? e.message : t("tryAgain"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={toggleLanguage} style={styles.lang}>
        <Text style={styles.langText}>{language === "ar" ? "EN" : "عربي"}</Text>
      </Pressable>
      <View style={styles.hero}>
        <Text style={styles.logo}>🎮</Text>
        <Text style={styles.title}>{t("appName")}</Text>
        <Text style={styles.subtitle}>{t("tagline")}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          style={styles.primaryButton}
          onPress={handleGuest}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color='#fff' />
          ) : (
            <Text style={styles.primaryText}>{t("playAsGuest")}</Text>
          )}
        </Pressable>
        <Link href='/(auth)/login' asChild>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>{t("loginOrCreate")}</Text>
          </Pressable>
        </Link>
        <Text style={styles.note}>{t("guestNote")}</Text>
      </View>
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
  logo: { fontSize: 66, marginBottom: 12 },
  title: { color: colors.text, fontSize: 36, fontWeight: "900" },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    marginTop: 10,
    textAlign: "center",
  },
  actions: { gap: 14 },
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
