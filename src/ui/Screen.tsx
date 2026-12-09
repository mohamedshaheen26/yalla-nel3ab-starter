import type { ReactNode, RefObject } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native";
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
  pinnedTop,
  edges = ["top", "bottom"],
  keyboardAvoiding,
  scrollRef,
}: {
  children: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  // A band that runs the full width of the window, above the column: the top
  // bar, which sits edge to edge while the page below keeps its gutter.
  bleedTop?: ReactNode;
  // A bar that stays put while the page scrolls under it. The phone's own
  // header goes here, so the way back and the screen's title never scroll off.
  pinnedTop?: ReactNode;
  edges?: ("top" | "bottom" | "left" | "right")[];
  // The page holds fields someone types into: keep the keyboard from covering
  // the page, so the field he is in can be brought above it.
  keyboardAvoiding?: boolean;
  // The scroll view itself, for a page that has to bring a field into view.
  scrollRef?: RefObject<ScrollViewInstance | null>;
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
  const pinned = pinnedTop ? <View style={{ width: "100%" }}>{pinnedTop}</View> : null;

  // The phone keeps its header above the page instead of in it: the bar stays
  // where it is while everything under it scrolls. The web's bar is part of the
  // page, so a wide window scrolls as one piece.
  const fixedBand = isDesktop ? null : band;
  const scrollingBand = isDesktop ? band : null;

  // The page dismisses the keyboard on a drag in the app, where the scroll view
  // only counts a real drag. On the web it counts every scroll event, including
  // the page's own scroll to the field he is in and the scroll the browser makes
  // when the keyboard opens, so there it closed the keyboard a moment after it
  // opened: the web page does not ask for the dismissal at all.
  const page = (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={{ paddingBottom: spacing.xl, flexGrow: 1 }}
      keyboardShouldPersistTaps='handled'
      keyboardDismissMode={Platform.OS === "web" ? "none" : "on-drag"}
    >
      {scrollingBand}
      {inner}
    </ScrollView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={edges}>
      {fixedBand}
      {pinned}
      {scroll ? (
        keyboardAvoiding ? (
          // The phone's window does not shrink for the keyboard when the app
          // draws edge to edge, so the page has to make the room itself: the
          // scroll view ends where the keyboard starts, and what is typed in
          // can be scrolled above it instead of hiding behind it.
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            {page}
          </KeyboardAvoidingView>
        ) : (
          page
        )
      ) : (
        <>
          {scrollingBand}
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
