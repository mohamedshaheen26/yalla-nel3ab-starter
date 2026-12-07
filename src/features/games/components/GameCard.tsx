import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import type { GameItem } from "../games";
import { styles } from "./GameCard.styles";

type GameCardProps = {
  game: GameItem;
  title: string;
  desc: string;
  badge: string;
};

export function GameCard({ game, title, desc, badge }: GameCardProps) {
  return (
    <View style={styles.card}>
      <MaterialCommunityIcons name={game.icon} size={30} color={colors.text} />

      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.desc}>{desc}</Text>
      </View>

      <Text style={styles.badge}>{badge}</Text>
    </View>
  );
}
