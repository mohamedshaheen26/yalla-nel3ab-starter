import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  const { user, displayName, signOut } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();

  async function logout() {
    try {
      await signOut();
      router.replace("/(auth)");
    } catch (e) {
      Alert.alert(t("error"), e instanceof Error ? e.message : t("tryAgain"));
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <MaterialCommunityIcons name='account' size={48} color={colors.text} />
      </View>
      <Text style={styles.title}>
        {displayName ??
          (user?.is_anonymous ? t("guestPlayer") : (user?.email ?? t("player")))}
      </Text>
      <Text style={styles.sub}>
        {user?.is_anonymous ? t("guestMode") : t("registeredAccount")}
      </Text>
      <Pressable style={styles.button} onPress={toggleLanguage}>
        <Text style={styles.buttonText}>
          {t("changeLanguage")} · {language.toUpperCase()}
        </Text>
      </Pressable>
      <Pressable style={styles.logout} onPress={logout}>
        <Text style={styles.logoutText}>{t("signOut")}</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.background,
    gap: 14,
  },
  avatar: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 50,
  },
  title: { color: colors.text, fontSize: 21, fontWeight: "900" },
  sub: { color: colors.muted },
  button: {
    width: "100%",
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    marginTop: 18,
  },
  buttonText: { color: colors.text, fontWeight: "700" },
  logout: {
    width: "100%",
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FCE8E8",
    alignItems: "center",
  },
  logoutText: { color: "#B42318", fontWeight: "800" },
});
