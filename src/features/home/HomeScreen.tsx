import { router } from "expo-router";
import { useState } from "react";

import { useJoinRoom } from "@/features/joinRoom/useJoinRoom";
import { useAvatar } from "@/lib/avatar";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { useTheme } from "@/theme/ThemeProvider";

import { HomeView } from "./HomeView";

export function HomeScreen() {
  const { displayName } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const { toggleScheme } = useTheme();
  const { avatarKey } = useAvatar();
  const { code, loading, error, changeCode, clearError, handleJoinRoom } = useJoinRoom();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <HomeView
      playerName={displayName ?? t("player")}
      avatarKey={avatarKey}
      code={code}
      joining={loading}
      joinError={error}
      notice={notice}
      onChangeCode={(value) => {
        changeCode(value);
        setNotice(null);
      }}
      onJoin={() => {
        setNotice(null);
        void handleJoinRoom();
      }}
      onClearError={clearError}
      onCreateRoom={() => router.push("/create-room")}
      // There is no public list of live rounds yet, so the design's second
      // button says so instead of opening an empty screen.
      onWatchLive={() => setNotice(t("liveRoundsSoon"))}
      onToggleLanguage={toggleLanguage}
      onToggleTheme={toggleScheme}
    />
  );
}
