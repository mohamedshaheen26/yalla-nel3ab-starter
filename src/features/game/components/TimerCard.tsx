import { Text, View } from "react-native";

import type { RoundEndMode } from "@/types/room";

import { styles } from "../game.styles";

export function TimerCard({
  remaining,
  isFinished,
  endMode,
}: {
  remaining: number;
  isFinished: boolean;
  endMode: RoundEndMode;
}) {
  return (
    <View style={styles.timerCard}>
      <Text style={styles.timerLabel}>
        {isFinished ? "انتهت الجولة" : "الوقت المتبقي"}
      </Text>
      <Text style={styles.timer}>
        {isFinished ? "00:00" : `00:${String(remaining).padStart(2, "0")}`}
      </Text>

      {endMode === "timer" && !isFinished && (
        <Text style={styles.timerHint}>الجولة بتخلص لما الوقت يخلص</Text>
      )}
    </View>
  );
}
