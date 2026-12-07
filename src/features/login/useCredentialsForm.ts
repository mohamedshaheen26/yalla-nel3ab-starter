import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";

// Email/password form shared by the login and sign-up buttons on the screen.
export function useCredentialsForm() {
  const { signIn, signUp } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(mode: "login" | "signup") {
    if (!email.trim() || password.length < 6) {
      return Alert.alert(t("error"), t("validation"));
    }

    try {
      setBusy(true);

      if (mode === "login") {
        await signIn(email.trim(), password);

        router.replace("/(tabs)");
      } else {
        await signUp(email.trim(), password);

        Alert.alert(t("success"), t("checkEmail"));
      }
    } catch (e) {
      Alert.alert(t("error"), e instanceof Error ? e.message : t("tryAgain"));
    } finally {
      setBusy(false);
    }
  }

  return { email, password, busy, setEmail, setPassword, submit };
}
