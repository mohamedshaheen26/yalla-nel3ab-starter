import type MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { ComponentProps } from "react";

import type { TranslationKey } from "@/providers/LanguageProvider";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

export type GameItem = {
  icon: IconName;
  title: TranslationKey;
  desc: TranslationKey;
};

export const GAMES: GameItem[] = [
  { icon: "bus", title: "busComplete", desc: "busDesc" },
  { icon: "incognito", title: "spy", desc: "spyDesc" },
  { icon: "palette", title: "drawGuess", desc: "drawDesc" },
  { icon: "brain", title: "trivia", desc: "triviaDesc" },
  { icon: "drama-masks", title: "mafia", desc: "mafiaDesc" },
];
