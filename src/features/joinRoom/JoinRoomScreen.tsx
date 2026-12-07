import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { styles } from "./joinRoom.styles";
import { useJoinRoom } from "./useJoinRoom";

export function JoinRoomScreen() {
  const { t } = useLanguage();
  const { code, loading, error, changeCode, clearError, handleJoinRoom } =
    useJoinRoom();

  // Leaving the screen clears the failure, so coming back to it does not show a
  // stale error from the last attempt.
  useFocusEffect(useCallback(() => () => clearError(), [clearError]));

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("joinRoom")}</Text>

      <Text style={styles.sub}>{t("enterRoomCode")}</Text>

      <TextInput
        value={code}
        onChangeText={changeCode}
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
