import { router } from "expo-router";
import { useState } from "react";

import { MAX_NAME_LENGTH } from "@/constants/welcome";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";

// Everything the welcome screen does: sign in as a guest, optionally with the
// name the player typed on the name step.
export function useGuestEntry() {
  const { signInAsGuest, updateDisplayName } = useAuth();
  const { t } = useLanguage();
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

  function handleChangeName(value: string) {
    setName(value.slice(0, MAX_NAME_LENGTH));
    setError("");
  }

  function startAskingName() {
    setAskingName(true);
    setError("");
  }

  return {
    busy,
    askingName,
    name,
    error,
    continueAsGuest,
    handleStart,
    handleChangeName,
    startAskingName,
  };
}
