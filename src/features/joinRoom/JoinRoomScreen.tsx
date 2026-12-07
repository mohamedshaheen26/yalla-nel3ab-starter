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
  const { code, loading, error, changeCode, handleJoinRoom } = useJoinRoom();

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
