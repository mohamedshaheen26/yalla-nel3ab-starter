import { router } from "expo-router";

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

  return (
    <HomeView
      playerName={displayName ?? t("player")}
      avatarKey={avatarKey}
      code={code}
      joining={loading}
      joinError={error}
      onChangeCode={changeCode}
      onJoin={() => void handleJoinRoom()}
      onClearError={clearError}
      onCreateRoom={() => router.push("/create-room")}
      onToggleLanguage={toggleLanguage}
      onToggleTheme={toggleScheme}
    />
  );
}
