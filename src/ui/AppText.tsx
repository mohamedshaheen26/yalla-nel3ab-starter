import { Text, type TextProps } from "react-native";

import { useTheme } from "@/theme/ThemeProvider";
import { type as typeScale, type TypeVariant } from "@/theme";

export type TextTone =
  | "default"
  | "muted"
  | "accent"
  | "primary"
  | "onPrimary"
  | "success"
  | "warning"
  | "error";

type AppTextProps = TextProps & {
  variant?: TypeVariant;
  tone?: TextTone;
  align?: "left" | "right" | "center";
};

export function AppText({
  variant = "bodyMd",
  tone = "default",
  align = "right",
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();

  const toneColor: Record<TextTone, string> = {
    default: colors.onSurface,
    muted: colors.onSurfaceVariant,
    accent: colors.accentText,
    primary: colors.primary,
    onPrimary: colors.onPrimary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
  };

  return (
    <Text
      {...rest}
      style={[
        typeScale[variant],
        { color: toneColor[tone], textAlign: align, writingDirection: "rtl" },
        style,
      ]}
    />
  );
}
