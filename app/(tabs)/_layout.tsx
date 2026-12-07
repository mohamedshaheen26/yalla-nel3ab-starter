import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs } from "expo-router";
import { StyleSheet, Text, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";

const TAB_ICONS = {
  index: "home",
  games: "gamepad-variant",
  profile: "account",
} as const;

type TabName = keyof typeof TAB_ICONS;

// The built-in tab label is squeezed to a few pixels tall on web, which clips
// it, so the icon and the label are drawn together as one tab icon instead.
function TabItem({
  name,
  label,
  color,
}: {
  name: TabName;
  label: string;
  color: ColorValue;
}) {
  return (
    <View style={styles.item}>
      <MaterialCommunityIcons
        name={TAB_ICONS[name]}
        size={20}
        color={color as string}
      />

      <Text numberOfLines={1} style={[styles.label, { color }]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingTop: 8,
          paddingBottom: 8 + insets.bottom,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("home"),
          headerTitle: t("appName"),
          tabBarIcon: ({ color }) => (
            <TabItem name='index' label={t("home")} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: t("games"),
          tabBarIcon: ({ color }) => (
            <TabItem name='games' label={t("games")} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("profile"),
          tabBarIcon: ({ color }) => (
            <TabItem name='profile' label={t("profile")} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  item: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "700",
  },
});
