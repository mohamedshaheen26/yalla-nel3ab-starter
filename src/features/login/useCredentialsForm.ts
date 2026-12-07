import { router } from "expo-router";
import { useState } from "react";

import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";

// Email/password form shared by the login and sign-up buttons on the screen.
// Failures land in `error` and are shown in the page: an alert does nothing on
// the web build.
export function useCredentialsForm() {
  const { signIn, signUp } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(mode: "login" | "signup") {
    setError("");
    setNotice("");

    if (!email.trim() || password.length < 6) {
      setError(t("validation"));
      return;
    }

    try {
      setBusy(true);

      if (mode === "login") {
        await signIn(email.trim(), password);

        router.replace("/(tabs)");
      } else {
        await signUp(email.trim(), password);

        setNotice(t("checkEmail"));
      }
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

  return { email, password, busy, error, notice, setEmail, setPassword, submit };
}
