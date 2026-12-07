// The letters a Bus Complete round can use.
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

export type BusLetter = (typeof BUS_LETTERS)[number];
