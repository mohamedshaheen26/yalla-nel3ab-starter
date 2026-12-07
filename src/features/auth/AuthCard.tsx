import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Card } from "@/ui/Card";
import { Icon, type IconName } from "@/ui/Icon";
import { Screen } from "@/ui/Screen";

// The chrome the account cards share: one centred card with the icon tile and
// the heading, the fields the screen passes in, then the divider, Google, the
// guest way in, and the line to the other card. No site header, at his word: the
// page stands on its own.
export function AuthCard({
  icon,
  title,
  subtitle,
  children,
  onGoogle,
  onGuest,
  footerText,
  footerAction,
  onFooterAction,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  children: ReactNode;
  // Both optional: the password card has neither, and then the divider and the
  // two ways in are not drawn at all.
  onGoogle?: () => void;
  onGuest?: () => void;
  footerText: string;
  footerAction: string;
  onFooterAction: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  return (
    <Screen scroll contentStyle={{ flexGrow: 1 }}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: isDesktop ? spacing.lg : spacing.md,
          paddingVertical: isDesktop ? 40 : spacing.lg,
        }}
      >
        <Card
          style={{
            width: "100%",
            maxWidth: 448,
            // The design's card is rounded-xl, which this design system sets to 28.
            borderRadius: radius.xl,
            padding: isDesktop ? spacing.xl : 20,
            gap: isDesktop ? spacing.lg : 20,
          }}
        >
          <View style={{ alignItems: "center", gap: spacing.sm }}>
            <View
              style={{
                width: isDesktop ? 48 : 44,
                height: isDesktop ? 48 : 44,
                borderRadius: radius.lg,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name={icon} size={isDesktop ? 24 : 22} tone='onPrimary' />
            </View>

            <AppText variant={isDesktop ? "headlineMd" : "headline"} align='center'>
              {title}
            </AppText>
            <AppText variant='bodyMd' tone='muted' align='center'>
              {subtitle}
            </AppText>
          </View>

          <View style={{ gap: spacing.md }}>
            {children}

            {onGoogle || onGuest ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.outlineVariant }} />
                <AppText variant='labelMd' tone='muted'>
                  {t("or")}
                </AppText>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.outlineVariant }} />
              </View>
            ) : null}

            {/* Text only on purpose: the account-circle glyph that used to sit
                here read as a red X on the dark button, which looked like a
                blocked state. The design set has no account screens, so there
                is no mark to match. */}
            {onGoogle ? (
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t("googleSignIn")}
              onPress={onGoogle}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                minHeight: isDesktop ? 48 : 44,
                paddingHorizontal: 20,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
                backgroundColor: colors.containerLow,
              }}
            >
              <AppText variant='labelLg'>{t("googleSignIn")}</AppText>
            </Pressable>
            ) : null}

            {onGuest ? (
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t("playAsGuestQuick")}
              onPress={onGuest}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                minHeight: 40,
                paddingHorizontal: spacing.md,
                borderRadius: radius.md,
              }}
            >
              <Icon name='sports-esports' size={20} color={colors.secondary} />
              <AppText variant='labelLg' style={{ color: colors.secondary }}>
                {t("playAsGuestQuick")}
              </AppText>
            </Pressable>
            ) : null}
          </View>

          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: colors.outlineVariant,
              paddingTop: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 4,
            }}
          >
            <AppText variant='bodyMd' tone='muted'>
              {footerText}
            </AppText>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={footerAction}
              onPress={onFooterAction}
            >
              <AppText variant='labelLg' tone='accent'>
                {footerAction}
              </AppText>
            </Pressable>
          </View>
        </Card>
      </View>
    </Screen>
  );
}
