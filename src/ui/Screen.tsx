import type { ReactNode } from "react";
import { ScrollView, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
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
  bleedTop,
  edges = ["top", "bottom"],
}: {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  // A band that runs the full width of the window, above the column: the top
  // bar, which sits edge to edge while the page below keeps its gutter.
  bleedTop?: ReactNode;
  edges?: ("top" | "bottom" | "left" | "right")[];
}) {
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const { width: windowWidth } = useWindowDimensions();

  // On a wide window the column keeps a real gutter instead of growing until it
  // touches the edges: the design's frames are capped at 72rem with space around
  // them, and below that cap the same margin has to come out of the window.
  const columnWidth = Math.min(CONTENT_MAX_WIDTH, Math.max(0, windowWidth - spacing.xl * 2));

  const inner = (
    <View
      style={[
        isDesktop
          ? { width: columnWidth, maxWidth: CONTENT_MAX_WIDTH, alignSelf: "center", flexGrow: 1 }
          : { width: "100%", maxWidth: 720, alignSelf: "center", flexGrow: 1 },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  const band = bleedTop ? <View style={{ width: "100%" }}>{bleedTop}</View> : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: spacing.xl, flexGrow: 1 }}
          keyboardShouldPersistTaps='handled'
        >
          {band}
          {inner}
        </ScrollView>
      ) : (
        <>
          {band}
          {inner}
        </>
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
            flexDirection: "row",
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
