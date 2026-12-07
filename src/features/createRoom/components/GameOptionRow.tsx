import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, Text } from "react-native";

import { colors } from "@/theme";
import type { ComponentProps } from "react";

import { styles } from "../gameOption.styles";
import type { GameType } from "@/types/room";

export type GameOption = {
  id: GameType;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
};

export function GameOptionRow({
  option,
  selected,
  onPress,
}: {
  option: GameOption;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, selected && styles.selected]}
    >
      <MaterialCommunityIcons
        name={option.icon}
        size={24}
        color={colors.text}
        style={styles.icon}
      />
      <Text style={styles.label}>{option.label}</Text>
      <Text style={styles.check}>{selected ? "✓" : ""}</Text>
    </Pressable>
  );
}
