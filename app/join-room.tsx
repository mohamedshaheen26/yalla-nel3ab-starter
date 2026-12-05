import { useLanguage } from "@/providers/LanguageProvider";
import { joinRoom } from "@/services/rooms";
import { colors } from "@/theme";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function JoinRoomScreen() {
  const { t } = useLanguage();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoinRoom = async () => {
    const normalizedCode = code.trim().toUpperCase();

    if (normalizedCode.length !== 6) {
      Alert.alert(t("error"), t("enterRoomCode"));
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const roomId = await joinRoom(normalizedCode);

      router.push({
        pathname: "/room/[id]",
        params: { id: roomId },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : t("tryAgain");

      Alert.alert(t("error"), message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("joinRoom")}</Text>

      <Text style={styles.sub}>{t("enterRoomCode")}</Text>

      <TextInput
        value={code}
        onChangeText={(value) =>
          setCode(
            value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, "")
              .slice(0, 6),
          )
        }
        placeholder='ABC123'
        placeholderTextColor={colors.muted}
        autoCapitalize='characters'
        autoCorrect={false}
        style={styles.input}
        maxLength={6}
      />

      <Pressable
        style={[styles.primary, loading && styles.disabled]}
        onPress={handleJoinRoom}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color='#fff' />
        ) : (
          <Text style={styles.primaryText}>{t("joinRoom")}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
    justifyContent: "center",
    gap: 14,
  },
  heading: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
  },
  sub: {
    color: colors.muted,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 15,
    padding: 18,
    fontSize: 22,
    textAlign: "center",
    letterSpacing: 5,
  },
  primary: {
    backgroundColor: colors.primary,
    padding: 17,
    alignItems: "center",
    borderRadius: 15,
  },
  disabled: {
    opacity: 0.6,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "900",
  },
});
