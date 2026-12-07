import type { ReactNode } from "react";
import { ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { spacing } from "@/theme";
import { CONTENT_MAX_WIDTH, useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";

// Every screen sits on the app background and keeps a readable column width on
// a wide browser window, the way the design's frames do.
export function Screen({
  children,
  scroll,
  contentStyle,
  edges = ["top", "bottom"],
}: {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: ("top" | "bottom" | "left" | "right")[];
}) {
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  const inner = (
    <View
      style={[
        { width: "100%", maxWidth: isDesktop ? CONTENT_MAX_WIDTH : 720, alignSelf: "center", flexGrow: 1 },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: spacing.xl, flexGrow: 1 }}
          keyboardShouldPersistTaps='handled'
        >
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

export function Section({
  title,
  hint,
  action,
  children,
}: {
  title?: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: spacing.md }}>
      {title ? (
        <View
          style={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.md,
          }}
        >
          <View style={{ flexShrink: 1, gap: 2 }}>
            <AppText variant='titleLg'>{title}</AppText>
            {hint ? <AppText variant='bodyMd' tone='muted'>{hint}</AppText> : null}
          </View>
          {action}
        </View>
      ) : null}
      <View style={{ gap: spacing.md }}>{children}</View>
    </View>
  );
}
