import { router } from "expo-router";
import { useState } from "react";
import { Platform } from "react-native";

import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";

export type CredentialsAction = "login" | "google" | "guest";

// The sign-in card's actions: email and password, Google, and the quick way in
// as a guest. The password reset has its own card. Failures land in `error` and are shown in the
// card, because an alert does nothing on the web build.
export function useCredentialsForm() {
  const { signIn, signInAsGuest, signInWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(action: CredentialsAction) {
    setError("");
    setNotice("");

    if (action === "login" && (!email.trim() || password.length < 6)) {
      setError(t("validation"));
      return;
    }

    if (action === "google" && Platform.OS !== "web") {
      setError(t("googleWebOnly"));
      return;
    }

    try {
      setBusy(true);

      if (action === "login") {
        await signIn(email.trim(), password);

        router.replace("/(tabs)");
      } else if (action === "google") {
        // The web build leaves the page for Google's consent screen and comes
        // back signed in, so there is nothing to route to from here.
        await signInWithGoogle();
      } else {
        await signInAsGuest();

        router.replace("/(tabs)");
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
