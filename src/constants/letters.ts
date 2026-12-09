// The letters a Bus Complete round can use: the Arabic set for a round played
// in Arabic, the Latin set for one played in English.
export const BUS_LETTERS = [
  "أ",
  "ب",
  "ت",
  "ج",
  "ح",
  "خ",
  "د",
  "ر",
  "ز",
  "س",
  "ش",
  "ص",
  "ط",
  "ع",
  "ف",
  "ق",
  "ك",
  "ل",
  "م",
  "ن",
  "ه",
  "و",
  "ي",
] as const;

export const BUS_LETTERS_EN = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
] as const;

export type BusLanguage = "ar" | "en";

export type BusLetter = (typeof BUS_LETTERS)[number] | (typeof BUS_LETTERS_EN)[number];

/** The letters a round is drawn from, in the language the round is played in. */
export function lettersFor(language: BusLanguage): readonly BusLetter[] {
  return language === "en" ? BUS_LETTERS_EN : BUS_LETTERS;
}

/** A value read back from the database, narrowed to a language a room can play in. */
export function isBusLanguage(value: unknown): value is BusLanguage {
  return value === "ar" || value === "en";
}
