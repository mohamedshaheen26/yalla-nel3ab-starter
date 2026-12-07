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

// The round's letter written the way the design writes it ("حرف الحاء (ح)")
// instead of showing the bare character.
const LETTER_NAMES: Record<string, string> = {
  ا: "الألف",
  ب: "الباء",
  ت: "التاء",
  ث: "الثاء",
  ج: "الجيم",
  ح: "الحاء",
  خ: "الخاء",
  د: "الدال",
  ذ: "الذال",
  ر: "الراء",
  ز: "الزاي",
  س: "السين",
  ش: "الشين",
  ص: "الصاد",
  ض: "الضاد",
  ط: "الطاء",
  ظ: "الظاء",
  ع: "العين",
  غ: "الغين",
  ف: "الفاء",
  ق: "القاف",
  ك: "الكاف",
  ل: "اللام",
  م: "الميم",
  ن: "النون",
  ه: "الهاء",
  و: "الواو",
  ي: "الياء",
};

export function letterHeading(letter: string, language: "ar" | "en") {
  if (language === "en") return `Letter ${letter}`;

  const name = LETTER_NAMES[normalizeLetter(letter)];

  return name ? `حرف ${name} (${letter})` : `حرف ${letter}`;
}
