import { Pressable, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { LogoBadge } from "@/ui/Button";
import { Icon } from "@/ui/Icon";

// The bar above the sign-in card: the brand with its tagline, and on the web
// the two switches, because a signed-out visitor may want the light theme or
// English before they have an account. The phone bar is the brand alone, as the
// design draws it, and the phone tagline is the short one.
export function BrandBar() {
  const { t, language, toggleLanguage } = useLanguage();
  const { colors, isDark, toggleScheme } = useTheme();
  const isDesktop = useIsDesktop();

  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: colors.outlineVariant,
        backgroundColor: colors.containerLowest,
      }}
    >
      <View
        style={{
          width: "100%",
          // The design keeps the bar's contents inside the same 80rem column as
          // the pages, so the brand does not sit against the window edge.
          maxWidth: 1280,
          alignSelf: "center",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
          paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
          paddingVertical: isDesktop ? 14 : 12,
        }}
      >
      <View style={{ flexDirection: "row", alignItems: "center", gap: isDesktop ? 12 : 10 }}>
        <LogoBadge size={isDesktop ? 40 : 36} />
        <View>
          <AppText variant={isDesktop ? "titleLg" : "titleMd"} numberOfLines={1}>
            {t("appName")}
          </AppText>
          <AppText variant={isDesktop ? "labelMd" : "labelSm"} tone='muted' numberOfLines={1}>
            {isDesktop ? `${t("appNameLatin")} • ${t("tagline")}` : t("taglineShort")}
          </AppText>
        </View>
      </View>

      {isDesktop ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("appearance")}
            onPress={toggleScheme}
            style={{
              width: 36,
              height: 36,
              borderRadius: radius.full,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              backgroundColor: colors.containerLow,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={isDark ? "light-mode" : "dark-mode"} size={18} tone='muted' />
          </Pressable>

          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t("appLanguage")}
            onPress={toggleLanguage}
            style={{
              height: 36,
              paddingHorizontal: 12,
              borderRadius: radius.full,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              backgroundColor: colors.containerLow,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AppText variant='monoMd'>{language === "ar" ? "EN" : "عربي"}</AppText>
          </Pressable>
        </View>
      ) : null}
      </View>
    </View>
  );
}
