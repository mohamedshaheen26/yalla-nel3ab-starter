import { Text, type TextProps } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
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
  align,
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const direction = language === "ar" ? "rtl" : "ltr";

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
        {
          color: toneColor[tone],
          textAlign: align ?? "auto",
          writingDirection: direction,
        },
        style,
      ]}
    />
  );
}
