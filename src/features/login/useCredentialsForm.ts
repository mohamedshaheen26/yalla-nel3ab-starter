import { router } from "expo-router";
import { useState } from "react";
import { Platform } from "react-native";

import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";

export type CredentialsAction = "login" | "signup" | "reset" | "google" | "guest";

// The sign-in card's actions: email and password, a password reset, Google, and
// the quick way in as a guest. Failures land in `error` and are shown in the
// card, because an alert does nothing on the web build.
export function useCredentialsForm() {
  const { signIn, signUp, signInAsGuest, sendPasswordReset, signInWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(action: CredentialsAction) {
    setError("");
    setNotice("");

    // A reset only needs the address; the rest need the password too.
    if (action === "login" || action === "signup" || action === "reset") {
      const wantsPassword = action !== "reset";

      if (!email.trim() || (wantsPassword && password.length < 6)) {
        setError(t("validation"));
        return;
      }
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
      } else if (action === "signup") {
        await signUp(email.trim(), password);

        setNotice(t("checkEmail"));
      } else if (action === "reset") {
        await sendPasswordReset(email.trim());

        setNotice(t("resetSent"));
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
