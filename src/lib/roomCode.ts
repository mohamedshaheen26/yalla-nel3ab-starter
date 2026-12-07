// Room codes: three letters and three digits ("MPF426"). They are written and
// copied without a dash, because the dash travels with the code when someone
// copies it and then breaks the paste. The database, the join lookup and the old
// rooms all use the six characters on their own.
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";

export function normalizeRoomCode(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

export function generateRoomCode() {
  const pick = (source: string) =>
    source[Math.floor(Math.random() * source.length)];

  let code = "";

  for (let i = 0; i < 3; i += 1) code += pick(LETTERS);
  for (let i = 0; i < 3; i += 1) code += pick(DIGITS);

  return code;
}

// One place decides how a code reads on screen, so the invite card, the create
// form and anything added later cannot drift apart again.
export function formatRoomCode(value: string) {
  return normalizeRoomCode(value);
}
