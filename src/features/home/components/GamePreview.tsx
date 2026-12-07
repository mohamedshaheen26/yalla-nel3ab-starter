import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps } from "react";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import { styles } from "./GamePreview.styles";

type GamePreviewProps = {
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  title: string;
  desc: string;
  badge: string;
};

export function GamePreview({ icon, title, desc, badge }: GamePreviewProps) {
  return (
    <View style={styles.game}>
      <MaterialCommunityIcons name={icon} size={30} color={colors.text} />
      <View style={styles.info}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.desc}>{desc}</Text>
      </View>
      <Text style={styles.coming}>{badge}</Text>
    </View>
  );
}
