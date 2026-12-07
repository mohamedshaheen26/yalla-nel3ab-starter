import { Text, View } from "react-native";

import { styles } from "../game.styles";

export function LetterCard({
  letter,
  roundNumber,
}: {
  letter: string;
  roundNumber: number;
}) {
  return (
    <View style={styles.letterCard}>
      <Text style={styles.muted}>الحرف المطلوب</Text>
      <Text style={styles.letter}>{letter}</Text>
      <Text style={styles.muted}>الجولة رقم {roundNumber}</Text>
    </View>
  );
}
