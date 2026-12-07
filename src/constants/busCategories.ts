import type { BusCategory, BusCategoryId } from "@/types/bus";

// The categories a Bus Complete round can use. A room picks which of these it
// plays with; the default is all of them.
export const BUS_CATEGORIES = [
  { id: "boy", label: "اسم ولد" },
  { id: "girl", label: "اسم بنت" },
  { id: "animal", label: "حيوان" },
  { id: "plant", label: "نبات" },
  { id: "object", label: "جماد" },
  { id: "country", label: "بلاد" },
  { id: "food", label: "أكلة" },
  { id: "job", label: "مهنة" },
] as const satisfies readonly BusCategory[];

export const DEFAULT_BUS_CATEGORY_IDS: BusCategoryId[] = BUS_CATEGORIES.map(
  (category) => category.id,
);
