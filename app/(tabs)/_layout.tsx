import { Tabs, router, usePathname } from "expo-router";
import { View } from "react-native";

import { useLanguage, type TranslationKey } from "@/providers/LanguageProvider";
import { useTheme } from "@/theme/ThemeProvider";
import { useIsDesktop } from "@/theme/breakpoints";
import { BottomBarView, type BottomTab } from "@/ui/BottomBar";
import { DesktopNav } from "@/ui/DesktopNav";
import type { IconName } from "@/ui/Icon";

const TABS: { name: string; labelKey: TranslationKey; icon: IconName }[] = [
  { name: "index", labelKey: "home", icon: "home" },
  { name: "games", labelKey: "games", icon: "sports-esports" },
  { name: "profile", labelKey: "profile", icon: "person" },
];

export default function TabsLayout() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const pathname = usePathname();

  const tabs: BottomTab[] = TABS.map((tab) => ({
    key: tab.name,
    label: t(tab.labelKey),
    icon: tab.icon,
  }));

  // Which pill is lit in the desktop nav. The tabs live under /(tabs), so the
  // path is the only thing to go on here.
  const activeKey = pathname.startsWith("/games")
    ? "games"
    : pathname.startsWith("/profile")
      ? "profile"
      : "index";

  return (
    <View style={{ flex: 1 }}>
      {isDesktop ? (
        <DesktopNav
          tabs={tabs}
          activeKey={activeKey}
          onPress={(key) => router.push(key === "index" ? "/" : `/${key}`)}
        />
      ) : null}

      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.background },
        }}
        tabBar={
          isDesktop
            ? () => null
            : ({ state, navigateToTab }) => (
                <BottomBarView
                  tabs={tabs}
                  activeKey={state.routes[state.index]?.name ?? "index"}
                  onPress={(key) => {
                    const route = state.routes.find((item) => item.name === key);

                    if (route) navigateToTab(route.key);
                  }}
                />
              )
        }
      >
        {TABS.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.labelKey) }} />
        ))}
      </Tabs>
    </View>
  );
}
