import type { TranslationKey } from "@/providers/LanguageProvider";
import type { GameType } from "@/types/room";

const names: Record<GameType, TranslationKey> = {
  bus_complete: "busComplete",
  draw_guess: "drawGuess",
  spy: "spy",
  trivia: "trivia",
  mafia: "mafia",
};

export function gameNameKey(gameType?: GameType | null): TranslationKey {
  return gameType && Object.hasOwn(names, gameType) ? names[gameType] : "unknownGame";
}
