import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLanguage, type TranslationKey } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Icon, type IconName } from "@/ui/Icon";

export type BottomTab = {
  key: string;
  label: string;
  icon: IconName;
};

// The three tabs the phone's bar carries. The tab navigator draws them, and a
// screen outside it that still shows the bar (create-room) reads the same list.
export const BOTTOM_TABS: {
  name: string;
  labelKey: TranslationKey;
  icon: IconName;
}[] = [
  { name: "index", labelKey: "home", icon: "home" },
  { name: "games", labelKey: "gamesTab", icon: "sports-esports" },
  { name: "profile", labelKey: "profile", icon: "person" },
];

export function useBottomTabs(): BottomTab[] {
  const { t } = useLanguage();

  return BOTTOM_TABS.map((tab) => ({
    key: tab.name,
    label: t(tab.labelKey),
    icon: tab.icon,
  }));
}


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
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  // The active tab is a 10% primary wash with a primary icon and label, as the
  // design draws it; the darker tint keeps it readable on the dark surface.
  const activeColor = isDark ? colors.accentText : colors.primary;

  return (
    <View
      style={{
        flexDirection: "row",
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
                backgroundColor: active ? `${colors.primary}1A` : "transparent",
              }}
            >
              <Icon
                name={tab.icon}
                size={22}
                color={active ? activeColor : colors.onSurfaceVariant}
              />
            </View>
            <AppText
              variant='labelMd'
              align='center'
              style={{ color: active ? activeColor : colors.onSurfaceVariant }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
