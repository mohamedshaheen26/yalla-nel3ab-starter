import { View } from "react-native";

import { AppText } from "@/ui/AppText";
import { Icon } from "@/ui/Icon";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

// Failures are shown in the page, next to the control that caused them, and
// cleared by the screen. Nothing here outlives the screen it belongs to, which
// is what used to happen with a toast rendered at the root.
export function InlineError({ message }: { message?: string | null }) {
  const { colors } = useTheme();

  if (!message) return null;

  return (
    <View
      accessibilityRole='alert'
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.error,
        backgroundColor: colors.errorContainer,
      }}
    >
      <Icon name='error-outline' size={18} color={colors.error} />
      <AppText variant='labelMd' style={{ color: colors.error, flexShrink: 1 }}>
        {message}
      </AppText>
    </View>
  );
}
