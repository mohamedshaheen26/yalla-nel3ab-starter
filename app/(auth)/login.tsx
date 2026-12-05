import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(mode: "login" | "signup") {
    if (!email.trim() || password.length < 6)
      return Alert.alert(t("error"), t("validation"));
    try {
      setBusy(true);
      if (mode === "login") await signIn(email.trim(), password);
      else await signUp(email.trim(), password);
      Alert.alert(
        t("success"),
        mode === "signup" ? t("checkEmail") : t("welcomeBack"),
      );
      router.replace("/");
    } catch (e) {
      Alert.alert(t("error"), e instanceof Error ? e.message : t("tryAgain"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Link href='/(auth)' style={styles.back}>
        ‹ {t("back")}
      </Link>
      <Text style={styles.title}>{t("account")}</Text>
      <TextInput
        style={styles.input}
        placeholder={t("email")}
        placeholderTextColor={colors.muted}
        autoCapitalize='none'
        keyboardType='email-address'
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder={t("password")}
        placeholderTextColor={colors.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Pressable
        style={styles.primary}
        disabled={busy}
        onPress={() => submit("login")}
      >
        <Text style={styles.primaryText}>{t("login")}</Text>
      </Pressable>
      <Pressable
        style={styles.secondary}
        disabled={busy}
        onPress={() => submit("signup")}
      >
        <Text style={styles.secondaryText}>{t("createAccount")}</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.background,
    gap: 14,
  },
  back: { color: colors.primary, fontWeight: "700", marginBottom: 16 },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    marginBottom: 12,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    color: colors.text,
  },
  primary: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
    marginTop: 8,
  },
  primaryText: { color: "#fff", fontWeight: "800" },
  secondary: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 17,
    alignItems: "center",
  },
  secondaryText: { color: colors.text, fontWeight: "700" },
});
