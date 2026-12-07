import { Text, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import type { BusCategory } from "@/types/bus";

import { styles } from "../results.styles";

export function AnswerRow({
  category,
  answer,
  points,
}: {
  category: BusCategory;
  answer: string;
  points: number;
}) {
  const { language } = useLanguage();

  return (
    <View style={styles.answerRow}>
      <View style={styles.answerInfo}>
        <Text style={styles.categoryName}>{category.label}</Text>

        <Text
          style={[
            styles.answerText,
            // A lone dash has no direction of its own, so it would sit on the
            // wrong side; align the value with the text.
            { textAlign: language === "ar" ? "right" : "left" },
          ]}
        >
          {answer || "-"}
        </Text>
      </View>

      <View
        style={[
          styles.pointsBadge,
          points > 0 ? styles.positivePoints : styles.zeroPoints,
        ]}
      >
        <Text
          style={[styles.categoryPoints, points === 0 && styles.zeroPointsText]}
        >
          {points} نقطة
        </Text>
      </View>
    </View>
  );
}
