import type { TranslationKey } from "@/providers/LanguageProvider";

// Supabase returns its errors as plain objects, not Error instances, so the
// message has to be read off whatever shape arrives.
function errorMessage(error: unknown) {
  if (typeof error === "string") return error;

  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;

    if (typeof message === "string") return message;
  }

  return "";
}

// Database errors come back in English; show something the player can act on.
export function joinErrorMessage(
  error: unknown,
  t: (key: TranslationKey) => string,
) {
  const message = errorMessage(error);

  if (/invalid room code/i.test(message)) return t("invalidRoomCode");
  if (/room not found/i.test(message)) return t("roomNotFound");
  if (/not accepting players/i.test(message)) return t("roomNotAccepting");
  if (/room is full/i.test(message)) return t("roomFull");

  return t("tryAgain");
}
