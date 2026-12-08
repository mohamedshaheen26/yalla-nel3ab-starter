import { ScrollView, View } from "react-native";

import { buildInfo, describeError, shareError } from "@/lib/crashGuard";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon } from "@/ui/Icon";
import { Screen } from "@/ui/Screen";

// What a player sees when something breaks. The point of it is that the app stays
// open: the message, the stack, a way to send it to us, and a way back in.
export function CrashScreen({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ padding: spacing.md, gap: spacing.md }}>
        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
            <Icon name='error-outline' size={22} tone='error' />
            <AppText variant='titleMd'>{t("crashTitle")}</AppText>
          </View>
          <AppText variant='bodyMd' tone='muted'>
            {t("crashBody")}
          </AppText>
        </Card>

        <Card style={{ gap: spacing.xs, maxHeight: 320 }}>
          <ScrollView>
            <AppText
              variant='labelSm'
              style={{
                fontFamily: "JetBrainsMono_600SemiBold",
                color: colors.onSurfaceVariant,
                textAlign: "left",
              }}
            >
              {describeError(error)}
            </AppText>
          </ScrollView>
        </Card>

        <AppText variant='labelSm' tone='muted'>
          {t("crashHint")}
        </AppText>

        <Button label={t("crashShare")} icon='share' onPress={() => void shareError(error)} />
        <AppText variant='labelSm' tone='muted' align='center'>
          {buildInfo()}
        </AppText>
        <Button label={t("crashRetry")} variant='secondary' onPress={onRetry} />
      </View>
    </Screen>
  );
}

// A small frame around it, so the crash screen is drawn even when the thing that
// broke was the theme or the language provider itself.
export function CrashScreenFallback({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <View
      style={{
        flex: 1,
        padding: spacing.lg,
        justifyContent: "center",
        backgroundColor: "#0F1115",
        borderRadius: radius.md,
      }}
    >
      <AppText variant='titleMd' style={{ color: "#FFFFFF" }}>
        {error.name}: {error.message}
      </AppText>
      <AppText variant='labelSm' style={{ color: "#FFB2B9", marginTop: spacing.sm }}>
        {describeError(error).slice(0, 1200)}
      </AppText>
      <View style={{ marginTop: spacing.md }}>
        <Button label='retry' variant='secondary' onPress={onRetry} />
      </View>
    </View>
  );
}
