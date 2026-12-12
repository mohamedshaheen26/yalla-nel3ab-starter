import type { GameType } from "@/types/room";

export function gameNameFor(gameType: GameType | undefined) {
  return gameType === "bus_complete"
    ? "أتوبيس كومبليت"
    : gameType === "spy"
      ? "مين الجاسوس؟"
      : gameType === "draw_guess"
        ? "ارسم وخمن"
        : (gameType ?? "");
}
