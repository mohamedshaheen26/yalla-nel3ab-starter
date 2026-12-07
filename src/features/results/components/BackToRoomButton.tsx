import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, Text, View } from "react-native";

import { styles } from "../results.styles";

export function BackToRoomButton({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.actionsContainer}>
      <Pressable style={styles.secondaryButton} onPress={onPress}>
        <View style={styles.actionButtonRow}>
          <MaterialCommunityIcons name='home' size={18} color='#FFFFFF' />

          <Text style={styles.actionButtonText}>العودة إلى الغرفة</Text>
        </View>
      </Pressable>
    </View>
  );
}
