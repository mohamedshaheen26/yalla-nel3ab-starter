import { Tabs } from "expo-router";
import { View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { useTheme } from "@/theme/ThemeProvider";
import { useIsDesktop } from "@/theme/breakpoints";
import { BOTTOM_TABS, BottomBarView, useBottomTabs } from "@/ui/BottomBar";

export default function TabsLayout() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  const tabs = useBottomTabs();

  return (
    <View style={{ flex: 1 }}>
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
        {BOTTOM_TABS.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.labelKey) }} />
        ))}
      </Tabs>
    </View>
  );
}
