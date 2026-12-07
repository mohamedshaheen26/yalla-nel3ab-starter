import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View } from "react-native";

import { colors } from "@/theme";

import type { BusPlayerResult } from "@/types/bus";

import { styles } from "../results.styles";

export function WinnerBanner({
  results,
  winners,
  topScore,
  hasWinner,
}: {
  results: BusPlayerResult[];
  winners: BusPlayerResult[];
  topScore: number;
  hasWinner: boolean;
}) {
  return (
    <View style={styles.winnerMessage}>
      {!hasWinner ? (
        <Text style={styles.winnerMessageText}>
          محدش جاب نقطة في الجولة دي
        </Text>
      ) : winners.length > 1 ? (
        <>
          <View style={styles.winnerRow}>
            <MaterialCommunityIcons
              name='handshake'
              size={20}
              color={colors.primary}
            />

            <Text style={styles.winnerMessageText}>
              تعادل! {winners.map((player) => player.displayName).join(" و ")}
            </Text>
          </View>

          <Text style={styles.winnerScore}>كل واحد حقق {topScore} نقطة</Text>
        </>
      ) : (
        <>
          <View style={styles.winnerRow}>
            <MaterialCommunityIcons
              name='party-popper'
              size={20}
              color={colors.primary}
            />

            <Text style={styles.winnerMessageText}>
              مبروك للفائز {results[0].displayName}!
            </Text>
          </View>

          <Text style={styles.winnerScore}>
            حقق {results[0].score} نقطة
          </Text>
        </>
      )}
    </View>
  );
}
