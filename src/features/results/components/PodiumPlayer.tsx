import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import type { BusPlayerResult } from "@/types/bus";

import { styles } from "../results.styles";

const PODIUM_LOOKS = {
  1: {
    color: "#F5B942",
    height: 130,
  },
  2: {
    color: "#A8B2C1",
    height: 105,
  },
  3: {
    color: "#C68A5A",
    height: 85,
  },
};

export function PodiumPlayer({
  player,
  rank,
}: {
  player: BusPlayerResult;
  rank: number;
}) {
  const config = PODIUM_LOOKS[rank as 1 | 2 | 3];

  return (
    <View style={styles.podiumItem}>
      <MaterialCommunityIcons
        name='medal'
        size={28}
        color={config?.color ?? "#A8B2C1"}
        style={styles.podiumMedal}
      />

      <Text style={styles.podiumName} numberOfLines={1}>
        {player.displayName}
      </Text>

      <Text style={styles.podiumScore}>{player.score}</Text>

      <View
        style={[
          styles.podiumBase,
          {
            height: config?.height,
            backgroundColor: config?.color,
          },
        ]}
      >
        <Text style={styles.podiumRank}>{rank}</Text>
      </View>
    </View>
  );
}
