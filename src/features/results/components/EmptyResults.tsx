import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { styles } from "../results.styles";

export function EmptyResults() {
  return (
    <View style={styles.emptyCard}>
      <MaterialCommunityIcons
        name='inbox-outline'
        size={40}
        color='#82958A'
      />

      <Text style={styles.empty}>لا توجد إجابات في هذه الجولة.</Text>
    </View>
  );
}
