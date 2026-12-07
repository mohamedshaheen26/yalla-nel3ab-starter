import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const { user, displayName } = useAuth();
  const { t } = useLanguage();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.welcome}>
        <View style={styles.eyebrowRow}>
          <MaterialCommunityIcons
            name='hand-wave'
            size={16}
            color={colors.primary}
          />
          <Text style={styles.eyebrow}>{t("welcome")}</Text>
        </View>
        <Text style={styles.heading}>{t("readyToPlay")}</Text>
        <Text style={styles.sub}>
          {displayName ??
            (user?.is_anonymous ? t("guestMode") : (user?.email ?? t("player")))}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          style={styles.create}
          onPress={() => router.push("/create-room")}
        >
          <MaterialCommunityIcons name='plus' size={28} color='#fff' />
          <Text style={styles.actionTitle}>{t("createRoom")}</Text>
          <Text style={styles.actionSub}>{t("createRoomSub")}</Text>
        </Pressable>
        <Pressable
          style={styles.join}
          onPress={() => router.push("/join-room")}
        >
          <MaterialCommunityIcons name='magnify' size={28} color='#fff' />
          <Text style={styles.actionTitle}>{t("joinRoom")}</Text>
          <Text style={styles.actionSub}>{t("joinRoomSub")}</Text>
        </Pressable>
      </View>
      <Text style={styles.section}>{t("popularGames")}</Text>
      <View style={styles.game}>
        <MaterialCommunityIcons name='bus' size={30} color={colors.text} />
        <View style={{ flex: 1 }}>
          <Text style={styles.gameTitle}>{t("busComplete")}</Text>
          <Text style={styles.gameDesc}>{t("busDesc")}</Text>
        </View>
        <Text style={styles.coming}>{t("soon")}</Text>
      </View>
      <View style={styles.game}>
        <MaterialCommunityIcons
          name='incognito'
          size={30}
          color={colors.text}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.gameTitle}>{t("spy")}</Text>
          <Text style={styles.gameDesc}>{t("spyDesc")}</Text>
        </View>
        <Text style={styles.coming}>{t("soon")}</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 22,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  welcome: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  eyebrow: { color: colors.primary, fontWeight: "800" },
  heading: { color: colors.text, fontSize: 27, fontWeight: "900" },
  sub: { color: colors.muted, marginTop: 8 },
  actions: { flexDirection: "row", gap: 12 },
  create: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 18,
    padding: 16,
  },
  join: {
    flex: 1,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  actionTitle: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 17,
    marginTop: 10,
  },
  actionSub: { color: "#E7F7EF", fontSize: 11, marginTop: 5 },
  section: { color: colors.text, fontSize: 20, fontWeight: "900" },
  game: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gameTitle: { color: colors.text, fontWeight: "800", fontSize: 16 },
  gameDesc: { color: colors.muted, fontSize: 12, marginTop: 4 },
  coming: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});
