import { router, usePathname } from "expo-router";
import { Pressable, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";

// The desktop nav: the same three destinations as the phone's bottom bar, as a
// small row of pills. It sits inside the screen's own header row, next to the
// logo, the language pill, the theme toggle and the player, rather than on a
// strip of its own. Below the breakpoint it renders nothing and the bottom bar
// takes over.
export function DesktopNav() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const pathname = usePathname();

  if (!isDesktop) return null;

  const tabs = [
    { key: "index", label: t("home"), path: "/" },
    { key: "games", label: t("games"), path: "/games" },
    { key: "profile", label: t("profile"), path: "/profile" },
  ];

  const activeKey = pathname.startsWith("/games")
    ? "games"
    : pathname.startsWith("/profile")
      ? "profile"
      : "index";

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
      {tabs.map((tab) => {
        const active = tab.key === activeKey;

        return (
          <Pressable
            key={tab.key}
            accessibilityRole='button'
            accessibilityState={{ selected: active }}
            onPress={() => router.push(tab.path as never)}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: 6,
              borderRadius: radius.full,
              backgroundColor: active ? colors.primary : "transparent",
            }}
          >
            <AppText
              variant='labelMd'
              numberOfLines={1}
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
