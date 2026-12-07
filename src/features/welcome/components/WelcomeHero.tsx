import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import { styles } from "./WelcomeHero.styles";

type WelcomeHeroProps = {
  title: string;
  subtitle: string;
};

export function WelcomeHero({ title, subtitle }: WelcomeHeroProps) {
  return (
    <View style={styles.hero}>
      <MaterialCommunityIcons
        name='gamepad-variant'
        size={64}
        color={colors.primary}
        style={styles.logo}
      />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}
