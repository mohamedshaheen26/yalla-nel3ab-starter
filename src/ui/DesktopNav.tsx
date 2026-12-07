import { Pressable, View } from "react-native";

import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import type { BottomTab } from "@/ui/BottomBar";

// The desktop header nav: the same three destinations as the phone's bottom
// bar, as a small row of pills with the current screen filled in.
export function DesktopNav({
  tabs,
  activeKey,
  onPress,
}: {
  tabs: BottomTab[];
  activeKey: string;
  onPress: (key: string) => void;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      {tabs.map((tab) => {
        const active = tab.key === activeKey;

        return (
          <Pressable
            key={tab.key}
            accessibilityRole='button'
            accessibilityState={{ selected: active }}
            onPress={() => onPress(tab.key)}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: 6,
              borderRadius: radius.full,
              backgroundColor: active ? colors.primary : "transparent",
            }}
          >
            <AppText
              variant='labelMd'
              style={{ color: active ? colors.onPrimary : colors.onSurfaceVariant }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
