import type { ReactNode } from "react";
import { View } from "react-native";

import { AppText } from "@/ui/AppText";
import { IconButton } from "@/ui/Button";
import { spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

// Sticky top bar from the design: back arrow, a title with an optional second
// line, and room for one or two actions on the other side.
export function ScreenHeader({
  title,
  subtitle,
  onBack,
  actions,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: ReactNode;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      {onBack ? <IconButton icon='arrow-forward' label='رجوع' onPress={onBack} /> : null}

      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant='titleLg' numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant='labelSm' tone='muted' numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {actions ? (
        <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.xs }}>
          {actions}
        </View>
      ) : null}
    </View>
  );
}
