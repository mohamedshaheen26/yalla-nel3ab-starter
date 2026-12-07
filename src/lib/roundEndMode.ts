import type { RoundEndMode } from "@/types/room";

export function isRoundEndMode(value: unknown): value is RoundEndMode {
  return value === "timer" || value === "bus" || value === "both";
}
