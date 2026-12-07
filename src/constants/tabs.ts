export const TAB_ICONS = {
  index: "home",
  games: "gamepad-variant",
  profile: "account",
} as const;

export type TabName = keyof typeof TAB_ICONS;
