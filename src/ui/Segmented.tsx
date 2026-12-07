import { Pressable, View } from "react-native";

import { AppText } from "@/ui/AppText";
import { Icon, type IconName } from "@/ui/Icon";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  hint?: string;
  icon?: IconName;
};

// Three-way picker used for the round end mode, matching the design's row of
// bordered tiles with the active one outlined in the primary colour.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  disabled,
  row,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  disabled?: boolean;
  // The design's wider frames put the glyph beside the label and its line under
  // both, on tiles that read from the start of the tile.
  row?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: "row", gap: spacing.sm }}>
      {options.map((option) => {
        const active = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole='radio'
            accessibilityState={{ selected: active, disabled }}
            onPress={disabled ? undefined : () => onChange?.(option.value)}
            style={{
              flex: 1,
              alignItems: row ? "flex-start" : "center",
              gap: spacing.xs,
              paddingVertical: row ? spacing.md : spacing.md,
              paddingHorizontal: row ? spacing.md : spacing.sm,
              borderRadius: radius.md,
              borderWidth: active ? 2 : 1,
              borderColor: active ? colors.primary : colors.outlineVariant,
              backgroundColor: active ? colors.container : colors.containerLow,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                alignSelf: row ? "stretch" : "center",
              }}
            >
              {option.icon ? (
                <Icon
                  name={option.icon}
                  size={20}
                  color={active ? colors.accentText : colors.onSurfaceVariant}
                />
              ) : null}
              <AppText
                variant={row ? "titleMd" : "labelMd"}
                align={row ? undefined : "center"}
                style={{
                  color: active ? colors.accentText : colors.onSurface,
                  flexShrink: row ? 1 : undefined,
                }}
              >
                {option.label}
              </AppText>
            </View>
            {option.hint ? (
              <AppText
                variant='labelSm'
                align={row ? undefined : "center"}
                tone='muted'
              >
                {option.hint}
              </AppText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
