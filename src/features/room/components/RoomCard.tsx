import { Text, View } from "react-native";

import { ROUND_END_MODE_LABELS } from "@/constants/roundEndMode";
import { categoriesFor, normalizeCategoryIds } from "@/lib/categories";
import { isRoundEndMode } from "@/lib/roundEndMode";
import type { Room } from "@/types/room";

import { styles } from "../room.styles";

export function RoomCard({
  room,
  playerCount,
  gameName,
}: {
  room: Room;
  playerCount: number;
  gameName: string;
}) {
  return (
    <View style={styles.roomCard}>
      <Text style={styles.muted}>كود الغرفة</Text>
      <Text style={styles.roomCode}>{room.code}</Text>

      <Text style={styles.gameName}>{gameName}</Text>

      <Text style={styles.muted}>
        {playerCount} / {room.max_players} لاعبين
      </Text>

      {room.game_type === "bus_complete" && (
        <>
          <View style={styles.settingRow}>
            <Text style={styles.muted}>نهاية الجولة</Text>

            <Text style={styles.settingValue}>
              {ROUND_END_MODE_LABELS[
                isRoundEndMode(room.round_end_mode)
                  ? room.round_end_mode
                  : "both"
              ]}
            </Text>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.muted}>الفئات</Text>

            <Text style={styles.settingValue}>
              {categoriesFor(normalizeCategoryIds(room.round_categories))
                .map((category) => category.label)
                .join(" · ")}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}
