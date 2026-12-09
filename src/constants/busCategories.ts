import type { BusCategory, BusCategoryId } from "@/types/bus";
import type { BusLanguage } from "@/constants/letters";

// The categories a Bus Complete round can use. A room picks which of these it
// plays with; the default is all of them. Each one carries the label it reads as
// in an Arabic round and in an English one, so a round played in English asks
// for the same eight things in English.
export const BUS_CATEGORIES = [
  { id: "boy", label: "اسم ولد", labelEn: "boy name" },
  { id: "girl", label: "اسم بنت", labelEn: "girl name" },
  { id: "animal", label: "حيوان", labelEn: "animal" },
  { id: "plant", label: "نبات", labelEn: "plant" },
  { id: "object", label: "جماد", labelEn: "thing" },
  { id: "country", label: "بلاد", labelEn: "country" },
  { id: "food", label: "أكلة", labelEn: "food" },
  { id: "job", label: "مهنة", labelEn: "job" },
] as const satisfies readonly BusCategory[];

export const DEFAULT_BUS_CATEGORY_IDS: BusCategoryId[] = BUS_CATEGORIES.map(
  (category) => category.id,
);

/** The label a built-in category reads as in the language the round is played in. */
export function builtInLabel(
  category: { label: string; labelEn?: string },
  language: BusLanguage,
): string {
  return language === "en" ? (category.labelEn ?? category.label) : category.label;
}
