import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";

import { ActionCard } from "./components/ActionCard";
import { GamePreview } from "./components/GamePreview";
import { GreetingCard } from "./components/GreetingCard";
import { styles } from "./home.styles";

export function HomeScreen() {
  const { user, displayName } = useAuth();
  const { t } = useLanguage();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <GreetingCard
        welcome={t("welcome")}
        heading={t("readyToPlay")}
        playerName={
          displayName ??
          (user?.is_anonymous ? t("guestMode") : (user?.email ?? t("player")))
        }
      />

      <View style={styles.actions}>
        <ActionCard
          primary
          icon='plus'
          title={t("createRoom")}
          sub={t("createRoomSub")}
          onPress={() => router.push("/create-room")}
        />
        <ActionCard
          icon='magnify'
          title={t("joinRoom")}
          sub={t("joinRoomSub")}
          onPress={() => router.push("/join-room")}
        />
      </View>

      <Text style={styles.section}>{t("popularGames")}</Text>

      <GamePreview
        icon='bus'
        title={t("busComplete")}
        desc={t("busDesc")}
        badge={t("soon")}
      />
      <GamePreview
        icon='incognito'
        title={t("spy")}
        desc={t("spyDesc")}
        badge={t("soon")}
      />
    </ScrollView>
  );
}
