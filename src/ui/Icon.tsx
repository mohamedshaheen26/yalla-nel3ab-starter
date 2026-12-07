import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { useTheme } from "@/theme/ThemeProvider";
import type { Palette } from "@/theme";

type IconTone = "default" | "muted" | "accent" | "primary" | "onPrimary" | "success" | "warning" | "error";

// The design uses Material Symbols; MaterialIcons is the closest set that ships
// with the app, and it understands the same names.
export type IconName = keyof typeof MaterialIcons.glyphMap;

export function Icon({
  name,
  size = 20,
  tone = "default",
  color,
}: {
  name: IconName;
  size?: number;
  tone?: IconTone;
  color?: string;
}) {
  const { colors } = useTheme();

  const toneColor: Record<IconTone, string> = {
    default: colors.onSurface,
    muted: colors.onSurfaceVariant,
    accent: colors.accentText,
    primary: colors.primary,
    onPrimary: colors.onPrimary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  };

  return <MaterialIcons name={name} size={size} color={color ?? toneColor[tone]} />;
}

export function iconColor(colors: Palette, tone: IconTone) {
  const map: Record<IconTone, string> = {
    default: colors.onSurface,
    muted: colors.onSurfaceVariant,
    accent: colors.accentText,
    primary: colors.primary,
    onPrimary: colors.onPrimary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  };

  return map[tone];
}
