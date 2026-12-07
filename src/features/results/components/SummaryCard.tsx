import { Text, View } from "react-native";

import { styles } from "../results.styles";

export function SummaryCard({ playerCount }: { playerCount: number }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryLabel}>عدد اللاعبين</Text>

      <Text style={styles.summaryValue}>{playerCount}</Text>
    </View>
  );
}
