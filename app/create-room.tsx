import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useLanguage } from "@/providers/LanguageProvider";
import { createRoom, type GameType } from "@/services/rooms";
import { colors } from "@/theme";
import { router } from "expo-router";
import { type ComponentProps, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

export default function CreateRoomScreen() {
  const { t } = useLanguage();

  const [selected, setSelected] = useState<GameType>("bus_complete");
  const [loading, setLoading] = useState(false);

  const options: {
    id: GameType;
    label: string;
    icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  }[] = [
    { id: "bus_complete", label: t("busComplete"), icon: "bus" },
    { id: "spy", label: t("spy"), icon: "incognito" },
  ];

  const handleCreateRoom = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const result = await createRoom(selected, 8);

      router.push({
        pathname: "/room/[id]",
        params: { id: result.roomId },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : t("tryAgain");

      Toast.show({
        type: "error",
        text1: t("error"),
        text2: message,
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("createRoom")}</Text>
      <Text style={styles.sub}>{t("chooseGame")}</Text>

      {options.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => setSelected(item.id)}
          style={[styles.option, selected === item.id && styles.selected]}
        >
          <MaterialCommunityIcons
            name={item.icon}
            size={24}
            color={colors.text}
            style={styles.icon}
          />
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.check}>{selected === item.id ? "✓" : ""}</Text>
        </Pressable>
      ))}

      <Pressable
        style={[styles.primary, loading && styles.disabled]}
        onPress={handleCreateRoom}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color='#fff' />
        ) : (
          <Text style={styles.primaryText}>{t("createRoom")}</Text>
        )}
      </Pressable>

      <Text style={styles.footnote}>{t("roomMvpNote")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
    gap: 14,
  },
  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 24,
  },
  sub: {
    color: colors.muted,
    marginBottom: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    padding: 17,
    borderRadius: 15,
  },
  selected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  icon: {
    width: 26,
  },
  label: {
    color: colors.text,
    fontWeight: "800",
    flex: 1,
  },
  check: {
    color: colors.primary,
    fontWeight: "900",
  },
  primary: {
    backgroundColor: colors.primary,
    padding: 17,
    alignItems: "center",
    borderRadius: 15,
    marginTop: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "900",
  },
  footnote: {
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
  },
});
