import { Pressable, Text, View } from "react-native";

import { BUS_CATEGORIES } from "@/constants/busCategories";
import type { BusCategoryId } from "@/types/bus";

import { styles } from "../chips.styles";

export function CategoryPicker({
  categoryIds,
  onToggle,
}: {
  categoryIds: BusCategoryId[];
  onToggle: (categoryId: BusCategoryId) => void;
}) {
  return (
    <View style={styles.categoryGrid}>
      {BUS_CATEGORIES.map((category) => {
        const picked = categoryIds.includes(category.id);

        return (
          <Pressable
            key={category.id}
            onPress={() => onToggle(category.id)}
            style={[styles.categoryChip, picked && styles.modeChipSelected]}
          >
            <Text
              style={[
                styles.modeChipText,
                picked && styles.modeChipTextSelected,
              ]}
            >
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
