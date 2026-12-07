import { View } from "react-native";

import type { BusPlayerResult } from "@/types/bus";

import { styles } from "../results.styles";
import { PodiumPlayer } from "./PodiumPlayer";

export function Podium({
  results,
  ranks,
}: {
  results: BusPlayerResult[];
  ranks: number[];
}) {
  return (
    <View style={styles.podium}>
      {results[1] && results[1].score > 0 && (
        <PodiumPlayer player={results[1]} rank={ranks[1]} />
      )}
      {results[0] && results[0].score > 0 && (
        <PodiumPlayer player={results[0]} rank={ranks[0]} />
      )}
      {results[2] && results[2].score > 0 && (
        <PodiumPlayer player={results[2]} rank={ranks[2]} />
      )}
    </View>
  );
}
