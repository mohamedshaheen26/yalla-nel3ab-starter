import type { TranslationKey } from "@/providers/LanguageProvider";

// Database errors come back in English; show something the player can act on.
export function joinErrorMessage(
  error: unknown,
  t: (key: TranslationKey) => string,
) {
  const message = error instanceof Error ? error.message : "";

  if (/invalid room code/i.test(message)) return t("invalidRoomCode");
  if (/room not found/i.test(message)) return t("roomNotFound");
  if (/not accepting players/i.test(message)) return t("roomNotAccepting");
  if (/room is full/i.test(message)) return t("roomFull");

  return message || t("tryAgain");
}
