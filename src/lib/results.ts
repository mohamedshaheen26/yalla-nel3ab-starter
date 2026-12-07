// Equal scores share a rank (1, 1, 3 ...) so a tie is not reported as a win.
export function computeRanks(scores: number[]): number[] {
  const ranks: number[] = [];

  scores.forEach((score, index) => {
    ranks.push(
      index > 0 && score === scores[index - 1] ? ranks[index - 1] : index + 1,
    );
  });

  return ranks;
}

// A player with no points is not ranked, so a round where nobody scored does
// not read as a first place.
export function rankLabel(rank: number, score: number) {
  if (score === 0) return "من غير نقاط";
  if (rank === 1) return "المركز الأول";
  if (rank === 2) return "المركز الثاني";
  if (rank === 3) return "المركز الثالث";
  return "مشارك";
}

// A player who wrote nothing must never win, so a round where nobody scored has
// no winner at all.
export function roundHasWinner(topScore: number) {
  return topScore > 0;
}
