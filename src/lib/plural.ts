// How a count of rounds reads next to its number. Arabic counts in four steps:
// one round, two rounds, three to ten rounds, and from eleven up it goes back to
// the singular, which is why "1 جولات" reads wrong to an Arabic speaker. English
// only needs one and many.
export function roundsWord(count: number, language: string) {
  const value = Math.abs(count);

  if (language === "ar") {
    if (value === 1) return "جولة";
    if (value === 2) return "جولتين";
    if (value >= 3 && value <= 10) return "جولات";
    return "جولة";
  }

  return value === 1 ? "round" : "rounds";
}
