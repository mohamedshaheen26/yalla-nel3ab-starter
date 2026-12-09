import type { ReactNode } from "react";
import { View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { DesktopNav } from "@/ui/DesktopNav";
import { AppText } from "@/ui/AppText";
import { IconButton } from "@/ui/Button";
import { HEADER_HEIGHT, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

// Sticky top bar from the design: back arrow, a title with an optional second
// line, and room for one or two actions on the other side.
export function ScreenHeader({
  title,
  subtitle,
  onBack,
  actions,
  nav,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: ReactNode;
  // Desktop only: the nav pills sit in the same row as the title and actions.
  nav?: boolean;
}) {
  const { colors } = useTheme();
  const { language } = useLanguage();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        // The one height every phone header shares, so this bar and the round's
        // own bar do not sit at two different heights on two screens.
        minHeight: HEADER_HEIGHT,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      {onBack ? (
        <IconButton
          icon={language === "ar" ? "arrow-forward" : "arrow-back"}
          label={language === "ar" ? "رجوع" : "Back"}
          onPress={onBack}
        />
      ) : null}

      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant='titleLg' numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant='labelSm' tone='muted' numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {nav ? (
        <View style={{ flex: 1, alignItems: "center" }}>
          <DesktopNav />
        </View>
      ) : null}

      {actions ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          {actions}
        </View>
      ) : null}
    </View>
  );
}
