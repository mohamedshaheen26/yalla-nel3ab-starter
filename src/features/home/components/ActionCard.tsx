import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps } from "react";
import { Pressable, Text } from "react-native";

import { styles } from "./ActionCard.styles";

type ActionCardProps = {
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  title: string;
  sub: string;
  primary?: boolean;
  onPress: () => void;
};

export function ActionCard({
  icon,
  title,
  sub,
  primary = false,
  onPress,
}: ActionCardProps) {
  return (
    <Pressable style={primary ? styles.create : styles.join} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={28} color='#fff' />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>{sub}</Text>
    </Pressable>
  );
}
