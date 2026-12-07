import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { styles } from "../game.styles";

export function FinishButton({
  finishing,
  onPress,
}: {
  finishing: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.finishButton, finishing && styles.disabled]}
      onPress={onPress}
      disabled={finishing}
    >
      {finishing ? (
        <ActivityIndicator color='#fff' />
      ) : (
        <View style={styles.finishButtonRow}>
          <MaterialCommunityIcons name='bus' size={18} color='#FFFFFF' />

          <Text style={styles.buttonText}>أتوبيس كومبليت!</Text>
        </View>
      )}
    </Pressable>
  );
}
