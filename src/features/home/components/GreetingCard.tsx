import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import { styles } from "./GreetingCard.styles";

type GreetingCardProps = {
  welcome: string;
  heading: string;
  playerName: string;
};

export function GreetingCard({
  welcome,
  heading,
  playerName,
}: GreetingCardProps) {
  return (
    <View style={styles.welcome}>
      <View style={styles.eyebrowRow}>
        <MaterialCommunityIcons
          name='hand-wave'
          size={16}
          color={colors.primary}
        />
        <Text style={styles.eyebrow}>{welcome}</Text>
      </View>
      <Text style={styles.heading}>{heading}</Text>
      <Text style={styles.sub}>{playerName}</Text>
    </View>
  );
}
