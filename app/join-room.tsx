import {
  useLanguage,
  type TranslationKey,
} from "@/providers/LanguageProvider";
import { joinRoom } from "@/services/rooms";
import { colors } from "@/theme";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

// Database errors come back in English; show something the player can act on.
function joinErrorMessage(error: unknown, t: (key: TranslationKey) => string) {
  const message = error instanceof Error ? error.message : "";

  if (/invalid room code/i.test(message)) return t("invalidRoomCode");
  if (/room not found/i.test(message)) return t("roomNotFound");
  if (/not accepting players/i.test(message)) return t("roomNotAccepting");
  if (/room is full/i.test(message)) return t("roomFull");

  return message || t("tryAgain");
}

export default function JoinRoomScreen() {
  const { t } = useLanguage();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoinRoom = async () => {
    const normalizedCode = code.trim().toUpperCase();

    if (normalizedCode.length !== 6) {
      setError(t("invalidRoomCode"));
      return;
    }

    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const roomId = await joinRoom(normalizedCode);

      router.push({
        pathname: "/room/[id]",
        params: { id: roomId },
      });
    } catch (err) {
      // Alert.alert is a no-op on web, so the error is shown in the page too.
      const message = joinErrorMessage(err, t);

      setError(message);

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
      <Text style={styles.heading}>{t("joinRoom")}</Text>

      <Text style={styles.sub}>{t("enterRoomCode")}</Text>

      <TextInput
        value={code}
        onChangeText={(value) => {
          setCode(
            value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, "")
              .slice(0, 6),
          );
          setError("");
        }}
        placeholder='ABC123'
        placeholderTextColor={colors.muted}
        autoCapitalize='characters'
        autoCorrect={false}
        style={[styles.input, error !== "" && styles.inputError]}
        maxLength={6}
      />

      {error !== "" && <Text style={styles.error}>{error}</Text>}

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
  inputError: {
    borderColor: "#f87171",
  },
  error: {
    color: "#f87171",
    textAlign: "center",
    fontWeight: "700",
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
