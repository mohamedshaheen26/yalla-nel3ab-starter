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
] as const;

export type BusCategory = (typeof BUS_CATEGORIES)[number];

export type BusCategoryId = BusCategory["id"];

export const DEFAULT_BUS_CATEGORY_IDS: BusCategoryId[] = BUS_CATEGORIES.map(
  (category) => category.id,
);

export function isBusCategoryId(value: unknown): value is BusCategoryId {
  return BUS_CATEGORIES.some((category) => category.id === value);
}

/**
 * Keep only known categories, in the canonical order and without repeats.
 * Anything unusable (missing column, empty list, unknown ids) falls back to all
 * of them, so a room without the setting plays exactly like before.
 */
export function normalizeCategoryIds(values: unknown): BusCategoryId[] {
  if (!Array.isArray(values)) return [...DEFAULT_BUS_CATEGORY_IDS];

  const picked = new Set(values.filter(isBusCategoryId));

  if (picked.size === 0) return [...DEFAULT_BUS_CATEGORY_IDS];

  return BUS_CATEGORIES.filter((category) => picked.has(category.id)).map(
    (category) => category.id,
  );
}

export function categoriesFor(ids: BusCategoryId[]): BusCategory[] {
  const wanted = new Set(ids);

  return BUS_CATEGORIES.filter((category) => wanted.has(category.id));
}

/**
 * The categories stored on a finished round (payload.categories), which is what
 * that round was actually played with.
 */
export function categoriesFromPayload(value: unknown): BusCategory[] {
  if (!Array.isArray(value)) return [...BUS_CATEGORIES];

  const ids = normalizeCategoryIds(
    value
      .map((item) =>
        item && typeof item === "object"
          ? (item as { id?: unknown }).id
          : undefined,
      )
      .filter(isBusCategoryId),
  );

  return categoriesFor(ids);
}
