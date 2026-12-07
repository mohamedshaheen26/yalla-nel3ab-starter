import { Text, View } from "react-native";

import { styles } from "../game.styles";

export function FinishedCard() {
  return (
    <View style={styles.finishedCard}>
      <Text style={styles.finishedText}>
        انتهت الجولة! انتظر مرحلة حساب النقاط.
      </Text>
    </View>
  );
}
