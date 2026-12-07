import { BUS_LETTERS } from "@/constants/letters";
import type { BusLetter } from "@/constants/letters";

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

  const index = Math.min(
    Math.floor(random() * letters.length),
    letters.length - 1,
  );

  return letters[index];
}
