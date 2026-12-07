import { router } from "expo-router";
import { useEffect, useState } from "react";

import { saveAvatarForUser, useAvatar } from "@/lib/avatar";
import { useSoundEffects } from "@/lib/sound";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { getProfileStats, getRecentMatches, type ProfileStats, type RecentMatch } from "@/services/profile";
import { useTheme } from "@/theme/ThemeProvider";

import { ProfileView } from "./ProfileView";

function errorText(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string" && message) return message;
  }

  return null;
}

export function ProfileScreen() {
  const { user, displayName, updateDisplayName, signOut } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const { isDark, toggleScheme } = useTheme();
  const { avatarKey, setAvatarKey } = useAvatar();
  const sound = useSoundEffects();

  const [draftName, setDraftName] = useState(displayName ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [matches, setMatches] = useState<RecentMatch[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(true);

  useEffect(() => {
    if (displayName) setDraftName(displayName);
  }, [displayName]);

  useEffect(() => {
    if (!user?.id) {
      setMatchesLoading(false);
      return;
    }

    let active = true;

    setMatchesLoading(true);

    Promise.all([getProfileStats(user.id), getRecentMatches(user.id)])
      .then(([nextStats, nextMatches]) => {
        if (!active) return;

        setStats(nextStats);
        setMatches(nextMatches);
      })
      .catch((err) => {
        if (active) setError(errorText(err) ?? t("tryAgain"));
      })
      .finally(() => {
        if (active) setMatchesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, t]);

  const handleSaveName = async () => {
    const trimmed = draftName.trim();

    if (!trimmed || saving) return;

    try {
      setSaving(true);
      setError(null);
      setSavedNotice(null);

      await updateDisplayName(trimmed);
      setSavedNotice(t("saved_"));
    } catch (err) {
      setError(errorText(err) ?? t("tryAgain"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfileView
      playerName={displayName ?? t("player")}
      avatarKey={avatarKey}
      draftName={draftName}
      saving={saving}
      error={error}
      savedNotice={savedNotice}
      stats={stats}
      matches={matches}
      matchesLoading={matchesLoading}
      isDark={isDark}
      languageLabel={language === "ar" ? "العربية" : "English"}
      soundEnabled={sound.enabled}
      onChangeName={(value) => {
        setDraftName(value);
        setError(null);
        setSavedNotice(null);
      }}
      onSaveName={handleSaveName}
      onClearError={() => setError(null)}
      // The pick is saved on the account as well, so it is still there on
      // another device or after the app is reinstalled.
      onPickAvatar={(key) => {
        setAvatarKey(key);
        setError(null);
        setSavedNotice(null);

        if (!user?.id) return;

        void saveAvatarForUser(user.id, key).then((saved) => {
          if (!saved) setError(t("tryAgain"));
        });
      }}
      onToggleTheme={toggleScheme}
      onToggleLanguage={toggleLanguage}
      onToggleSound={sound.toggle}
      onSignOut={() => {
        void signOut().then(() => router.replace("/(auth)"));
      }}
      // A past match has no page of its own yet; the room it happened in is the
      // closest real destination.
      onOpenMatch={(match) => router.push({ pathname: "/room/[id]", params: { id: match.id } })}
    />
  );
}
