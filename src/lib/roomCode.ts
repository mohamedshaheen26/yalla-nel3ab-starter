// Room codes as the design writes them: three letters, a dash, three digits
// ("JMA-482"). The dash is presentation only. The database, the join lookup and
// the old rooms all use the six characters on their own, so everything is stored
// and compared without it.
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

export function formatRoomCode(value: string) {
  const code = normalizeRoomCode(value);

  return code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code;
}
