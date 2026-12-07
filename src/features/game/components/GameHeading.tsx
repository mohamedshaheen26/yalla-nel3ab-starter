import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import { styles } from "../game.styles";

export function GameHeading() {
  return (
    <View style={styles.headingRow}>
      <MaterialCommunityIcons name='bus' size={24} color={colors.primary} />

      <Text style={styles.heading}>أتوبيس كومبليت</Text>
    </View>
  );
}
