import { Pressable, Text, View } from "react-native";

import { ROUND_END_MODE_SHORT_LABELS } from "@/constants/roundEndMode";
import type { RoundEndMode } from "@/types/room";

import { styles } from "../chips.styles";

const MODES: RoundEndMode[] = ["timer", "bus", "both"];

export function RoundEndModePicker({
  endMode,
  onChange,
}: {
  endMode: RoundEndMode;
  onChange: (mode: RoundEndMode) => void;
}) {
  return (
    <View style={styles.modeRow}>
      {MODES.map((mode) => (
        <Pressable
          key={mode}
          onPress={() => onChange(mode)}
          style={[styles.modeChip, endMode === mode && styles.modeChipSelected]}
        >
          <Text
            style={[
              styles.modeChipText,
              endMode === mode && styles.modeChipTextSelected,
            ]}
          >
            {ROUND_END_MODE_SHORT_LABELS[mode]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
