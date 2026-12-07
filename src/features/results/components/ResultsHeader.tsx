import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { styles } from "../results.styles";

export function ResultsHeader() {
  return (
    <View style={styles.header}>
      <MaterialCommunityIcons name='trophy' size={52} color='#F5B942' />

      <Text style={styles.heading}>نتائج الجولة</Text>

      <Text style={styles.subtitle}>شوف مين بطل الجولة!</Text>
    </View>
  );
}
