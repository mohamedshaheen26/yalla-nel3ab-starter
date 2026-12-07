import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { rankLabel } from "@/lib/results";
import type { BusCategory, BusPlayerResult } from "@/types/bus";

import { styles } from "../results.styles";
import { AnswerRow } from "./AnswerRow";

export function PlayerResultCard({
  player,
  rank,
  categories,
}: {
  player: BusPlayerResult;
  rank: number;
  categories: BusCategory[];
}) {
  return (
    <View style={styles.playerCard}>
      <View style={styles.playerHeader}>
        <View
          style={[styles.rank, player.score > 0 && rank === 1 && styles.firstRank]}
        >
          <Text style={styles.rankText}>{player.score > 0 ? rank : "—"}</Text>
        </View>

        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>{player.displayName}</Text>

          <View style={styles.playerRankRow}>
            {player.score > 0 && rank === 1 && (
              <MaterialCommunityIcons
                name='trophy'
                size={13}
                color='#F5B942'
              />
            )}

            <Text style={styles.playerRank}>
              {rankLabel(rank, player.score)}
            </Text>
          </View>
        </View>

        <View style={styles.scoreBox}>
          <Text style={styles.playerScore}>{player.score}</Text>

          <Text style={styles.scoreLabel}>نقطة</Text>
        </View>
      </View>

      <View style={styles.answers}>
        {categories.map((category) => (
          <AnswerRow
            key={category.id}
            category={category}
            answer={player.answers[category.id] ?? ""}
            points={player.categoryScores?.[category.id] ?? 0}
          />
        ))}
      </View>
    </View>
  );
}
