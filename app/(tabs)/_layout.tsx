import { Tabs } from "expo-router";
import { useLanguage } from "@/providers/LanguageProvider";
import { colors } from "@/theme";

export default function TabsLayout() {
  const { t } = useLanguage();
  return <Tabs screenOptions={{
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.text,
    tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted
  }}>
    <Tabs.Screen name="index" options={{ title: t("home"), tabBarLabel: t("home"), headerTitle: t("appName") }} />
    <Tabs.Screen name="games" options={{ title: t("games"), tabBarLabel: t("games") }} />
    <Tabs.Screen name="profile" options={{ title: t("profile"), tabBarLabel: t("profile") }} />
  </Tabs>;
}