import { Pressable, View } from "react-native";

import { AppText } from "@/ui/AppText";
import { Icon } from "@/ui/Icon";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

// Minus / value / plus row from the design's room settings.
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 10,
  step = 1,
  suffix,
  disabled,
}: {
  value: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  const move = (delta: number) => {
    const next = Math.min(max, Math.max(min, value + delta * step));
    if (next !== value) onChange?.(next);
  };

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.md,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        borderRadius: radius.md,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.sm,
      }}
    >
      <Pressable
        accessibilityRole='button'
        accessibilityLabel='زيادة'
        onPress={disabled ? undefined : () => move(1)}
        style={{
          width: 32,
          height: 32,
          borderRadius: radius.sm,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.container,
          opacity: disabled || value >= max ? 0.4 : 1,
        }}
      >
        <Icon name='add' size={18} />
      </Pressable>

      <AppText variant='titleLg' align='center' style={{ minWidth: 56 }}>
        {suffix ? `${value} ${suffix}` : String(value)}
      </AppText>

      <Pressable
        accessibilityRole='button'
        accessibilityLabel='تقليل'
        onPress={disabled ? undefined : () => move(-1)}
        style={{
          width: 32,
          height: 32,
          borderRadius: radius.sm,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.container,
          opacity: disabled || value <= min ? 0.4 : 1,
        }}
      >
        <Icon name='remove' size={18} />
      </Pressable>
    </View>
  );
}
