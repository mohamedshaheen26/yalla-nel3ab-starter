import { Pressable } from "react-native";

import { AppText } from "@/ui/AppText";
import { Icon, type IconName } from "@/ui/Icon";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

export function Chip({
  label,
  icon,
  selected,
  disabled,
  onPress,
  tone = "primary",
}: {
  label: string;
  icon?: IconName;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  tone?: "primary" | "success";
}) {
  const { colors } = useTheme();

  const selectedBackground = tone === "success" ? colors.successContainer : colors.primary;
  const selectedText = tone === "success" ? colors.onSuccessContainer : colors.onPrimary;

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ selected, disabled }}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: selected ? selectedBackground : colors.outlineVariant,
        backgroundColor: selected ? selectedBackground : colors.containerLow,
        opacity: disabled ? 0.75 : 1,
      }}
    >
      {icon ? (
        <Icon
          name={icon}
          size={16}
          color={selected ? selectedText : colors.onSurfaceVariant}
        />
      ) : null}
      <AppText
        variant='labelMd'
        style={{ color: selected ? selectedText : colors.onSurfaceVariant }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

// Small count badge, e.g. "4 / 8" on the players card.
export function Badge({
  label,
  tone = "primary",
}: {
  label: string;
  tone?: "primary" | "success" | "warning" | "muted";
}) {
  const { colors } = useTheme();

  const background: Record<string, string> = {
    primary: colors.primary,
    success: colors.successContainer,
    warning: colors.warningContainer,
    muted: colors.container,
  };

  const text: Record<string, string> = {
    primary: colors.onPrimary,
    success: colors.onSuccessContainer,
    warning: colors.onWarningContainer,
    muted: colors.onSurfaceVariant,
  };

  return (
    <AppText
      variant='labelSm'
      style={{
        backgroundColor: background[tone],
        color: text[tone],
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: radius.full,
        overflow: "hidden",
      }}
    >
      {label}
    </AppText>
  );
}
