import { router } from "expo-router";
import { useEffect, useState } from "react";

import { saveAvatarForUser, useAvatar } from "@/lib/avatar";
import { useSoundEffects } from "@/lib/sound";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { getProfileStats, getRecentMatches, type ProfileStats, type RecentMatch } from "@/services/profile";
import { useTheme } from "@/theme/ThemeProvider";

import { ProfileView } from "./ProfileView";
import type { AvatarKey } from "@/ui/Avatar";

function errorText(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string" && message) return message;
  }

  return null;
}

export function ProfileScreen() {
  const { user, loading: authLoading, displayName, updateDisplayName, signOut } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const { isDark, toggleScheme } = useTheme();
  const { avatarKey, setAvatarKey } = useAvatar();
  const sound = useSoundEffects();

  const [draftName, setDraftName] = useState(displayName ?? "");
  // The pick waits for the save button, like the name does.
  const [draftAvatarKey, setDraftAvatarKey] = useState<AvatarKey | null>(avatarKey);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [matches, setMatches] = useState<RecentMatch[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(true);

  // The account page belongs to a player: a visitor who reaches the address gets
  // the sign-in card, the same as the tab.
  useEffect(() => {
    if (!authLoading && !user) router.replace("/(auth)/login");
  }, [authLoading, user]);

  useEffect(() => {
    if (displayName) setDraftName(displayName);
  }, [displayName]);

  useEffect(() => {
    setDraftAvatarKey(avatarKey);
  }, [avatarKey]);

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

      // The avatar picked in the list reaches the account here too, so the
      // header and the rest of the app change at the same moment.
      if (draftAvatarKey && draftAvatarKey !== avatarKey) {
        if (user?.id) {
          const saved = await saveAvatarForUser(user.id, draftAvatarKey);

          if (!saved) {
            setError(t("tryAgain"));
            return;
          }
        }

        setAvatarKey(draftAvatarKey);
      }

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
      draftAvatarKey={draftAvatarKey}
      onPickAvatar={(key) => {
        setDraftAvatarKey(key);
        setError(null);
        setSavedNotice(null);
      }}
      onToggleTheme={toggleScheme}
      onToggleLanguage={toggleLanguage}
      onToggleSound={sound.toggle}
      canEdit={Boolean(user)}
      onSignOut={
        user
          ? () => {
              void signOut().then(() => router.replace("/(tabs)"));
            }
          : undefined
      }
      // A past match has no page of its own yet; the room it happened in is the
      // closest real destination.
      onOpenMatch={(match) => router.push({ pathname: "/room/[id]", params: { id: match.id } })}
    />
  );
}
