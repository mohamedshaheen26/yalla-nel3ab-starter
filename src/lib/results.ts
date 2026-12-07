// Equal scores share a rank (1, 1, 3 ...) so a tie is not reported as a win.
// A finish time breaks the tie: of two players on the same score, the one who
// tapped "خلصت" first takes the higher place, and a player with no time at all
// is behind one who has it. The score itself is never touched.
//
// The list arrives sorted, fastest first, so two players share a place only when
// their times are the same: one of them being quicker is what separates them.
export function computeRanks(
  scores: number[],
  elapsed?: (number | null)[],
): number[] {
  const ranks: number[] = [];

  scores.forEach((score, index) => {
    const tied =
      index > 0 &&
      score === scores[index - 1] &&
      sameTime(elapsed?.[index - 1], elapsed?.[index]);

    ranks.push(tied ? ranks[index - 1] : index + 1);
  });

  return ranks;
}

// Two players keep the same place only when neither of them was quicker. A
// player with no finish time is slower than one who has it.
function sameTime(previous?: number | null, next?: number | null) {
  const before = previous ?? null;
  const after = next ?? null;

  if (before === null && after === null) return true;
  if (before === null || after === null) return false;

  return before === after;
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
