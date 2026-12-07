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

// Rounds are stored with upper(trim(letter)), so compare the same way.
export function normalizeLetter(value: string) {
  return value.trim().toUpperCase();
}

/**
 * Pick a letter that has not been used in this session yet.
 *
 * Once every letter has been used the cycle starts over, skipping the letter
 * that was just played so a round never repeats the one before it.
 */
export function pickUnusedLetter(
  used: string[],
  previous?: string,
  random: () => number = Math.random,
): BusLetter {
  const usedLetters = new Set(used.map(normalizeLetter));

  const available = BUS_LETTERS.filter(
    (letter) => !usedLetters.has(normalizeLetter(letter)),
  );

  const pool =
    available.length > 0
      ? available
      : BUS_LETTERS.filter(
          (letter) => normalizeLetter(letter) !== normalizeLetter(previous ?? ""),
        );

  const letters = pool.length > 0 ? pool : BUS_LETTERS;

  const index = Math.min(Math.floor(random() * letters.length), letters.length - 1);

  return letters[index];
}
