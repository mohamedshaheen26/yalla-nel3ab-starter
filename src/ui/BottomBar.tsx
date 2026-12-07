import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Icon, type IconName } from "@/ui/Icon";

export type BottomTab = {
  key: string;
  label: string;
  icon: IconName;
};

// The design's bottom bar: icon over a label, the active tab on a tinted pill.
// It is drawn here rather than by the navigator so the same component can be
// rendered on its own in review screenshots.
export function BottomBarView({
  tabs,
  activeKey,
  onPress,
}: {
  tabs: BottomTab[];
  activeKey: string;
  onPress: (key: string) => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "space-around",
        backgroundColor: colors.containerLowest,
        borderTopWidth: 1,
        borderTopColor: colors.outlineVariant,
        paddingTop: spacing.sm,
        paddingBottom: spacing.sm + insets.bottom,
      }}
    >
      {tabs.map((tab) => {
        const active = tab.key === activeKey;

        return (
          <Pressable
            key={tab.key}
            accessibilityRole='tab'
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.label}
            onPress={() => onPress(tab.key)}
            style={{
              flex: 1,
              alignItems: "center",
              gap: 2,
              paddingVertical: spacing.xs,
            }}
          >
            <View
              style={{
                paddingHorizontal: spacing.md,
                paddingVertical: 4,
                borderRadius: radius.full,
                backgroundColor: active ? colors.primaryContainer : "transparent",
              }}
            >
              <Icon
                name={tab.icon}
                size={22}
                color={active ? colors.accentText : colors.onSurfaceVariant}
              />
            </View>
            <AppText
              variant='labelSm'
              align='center'
              style={{ color: active ? colors.accentText : colors.onSurfaceVariant }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
