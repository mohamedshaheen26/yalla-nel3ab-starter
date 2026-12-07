import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import { styles } from "../results.styles";

export function EmptyResults() {
  return (
    <View style={styles.emptyCard}>
      <MaterialCommunityIcons
        name='inbox-outline'
        size={40}
        color={colors.muted}
      />

      <Text style={styles.empty}>لا توجد إجابات في هذه الجولة.</Text>
    </View>
  );
}
