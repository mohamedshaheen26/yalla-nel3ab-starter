import type { RoundEndMode } from "@/types/room";

export const ROUND_END_MODE_LABELS: Record<RoundEndMode, string> = {
  timer: "بالوقت",
  bus: "بأتوبيس كومبليت",
  both: "بالوقت أو أتوبيس كومبليت",
};

// Shorter labels for the three-choice row in the create-room screen.
export const ROUND_END_MODE_SHORT_LABELS: Record<RoundEndMode, string> = {
  timer: "بالوقت",
  bus: "بأتوبيس",
  both: "الاتنين",
};

export const ROUND_END_MODES: RoundEndMode[] = ["timer", "bus", "both"];
