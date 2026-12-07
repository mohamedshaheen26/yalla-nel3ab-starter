import { useState, type ReactNode } from "react";
import { Pressable, TextInput, View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Icon, type IconName } from "@/ui/Icon";

// One labelled field of the sign-in and sign-up cards: the label, the box, the
// icon on the reading start side, and for a password the eye that shows it.
export function AuthField({
  label,
  labelAccessory,
  value,
  onChangeText,
  placeholder,
  icon,
  latin,
  email,
  secure,
}: {
  label: string;
  // Something that belongs on the label's line, such as "forgot your password?".
  labelAccessory?: ReactNode;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon: IconName;
  // Latin input (an address or a password) reads left to right even in Arabic.
  latin?: boolean;
  email?: boolean;
  secure?: boolean;
}) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const [revealed, setRevealed] = useState(false);

  const startSide = language === "ar" ? { right: 12 } : { left: 12 };
  const endSide = language === "ar" ? { left: 10 } : { right: 10 };

  return (
    <View style={{ gap: 6 }}>
      {labelAccessory ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.sm,
          }}
        >
          <AppText variant='labelLg'>{label}</AppText>
          {labelAccessory}
        </View>
      ) : (
        <AppText variant='labelLg'>{label}</AppText>
      )}

      <View style={{ justifyContent: "center" }}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.onSurfaceVariant}
          autoCapitalize={latin ? "none" : "words"}
          autoCorrect={false}
          keyboardType={email ? "email-address" : "default"}
          secureTextEntry={secure && !revealed}
          style={{
            height: isDesktop ? 48 : 44,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.outlineVariant,
            backgroundColor: colors.containerLow,
            color: colors.onSurface,
            fontSize: 16,
            textAlign: latin ? "left" : "auto",
            paddingStart: 40,
            paddingEnd: secure ? 44 : spacing.md,
          }}
        />
        <View style={[{ position: "absolute" }, startSide]} pointerEvents='none'>
          <Icon name={icon} size={20} tone='muted' />
        </View>

        {secure ? (
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={revealed ? t("hidePassword") : t("showPassword")}
            onPress={() => setRevealed((current) => !current)}
            style={[{ position: "absolute" }, endSide]}
          >
            <Icon name={revealed ? "visibility-off" : "visibility"} size={20} tone='muted' />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
