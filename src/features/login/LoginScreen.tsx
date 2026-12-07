import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import { Link } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";

import { styles } from "./login.styles";
import { useCredentialsForm } from "./useCredentialsForm";

export function LoginScreen() {
  const { t } = useLanguage();
  const { email, password, busy, setEmail, setPassword, submit } =
    useCredentialsForm();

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
