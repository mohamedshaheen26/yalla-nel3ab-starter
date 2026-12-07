import { View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";

export type PodiumEntry = {
  userId: string;
  name: string;
  score: number;
};

// The top three of a round, laid out the way the design draws it: three cards in
// a row, second on the right, the winner in the middle with a primary border and
// a bigger avatar, third on the left.
export function ResultPodium({
  entries,
  firstLabel,
}: {
  entries: PodiumEntry[];
  firstLabel?: string;
}) {
  const [first, second, third] = entries;

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "flex-start",
        justifyContent: "center",
        gap: spacing.sm,
      }}
    >
      {second ? <PodiumCard entry={second} place={2} /> : <View style={{ flex: 1 }} />}
      {first ? <PodiumCard entry={first} place={1} label={firstLabel} /> : null}
      {third ? <PodiumCard entry={third} place={3} /> : <View style={{ flex: 1 }} />}
    </View>
  );
}

function PodiumCard({
  entry,
  place,
  label: labelOverride,
}: {
  entry: PodiumEntry;
  place: 1 | 2 | 3;
  label?: string;
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const featured = place === 1;
  const label =
    labelOverride ??
    (place === 1 ? t("placeFirst") : place === 2 ? t("placeSecond") : t("placeThird"));

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        gap: spacing.xs,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xs,
        borderRadius: radius.lg,
        borderWidth: featured ? 2 : 1,
        borderColor: featured ? colors.primary : colors.outlineVariant,
        backgroundColor: colors.container,
      }}
    >
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          gap: 4,
          paddingHorizontal: spacing.sm,
          paddingVertical: 2,
          borderRadius: radius.full,
          backgroundColor: featured ? colors.primary : colors.containerLow,
        }}
      >
        <AppText variant='labelSm' style={{ color: featured ? colors.onPrimary : colors.onSurfaceVariant }}>
          {place}
        </AppText>
        <AppText variant='labelSm' style={{ color: featured ? colors.onPrimary : colors.onSurfaceVariant }}>
          {label}
        </AppText>
      </View>

      <View style={{ marginTop: spacing.xs }}>
        <Avatar size={featured ? 60 : 44} emphasis={featured} />

        <View
          style={{
            position: "absolute",
            bottom: -4,
            left: -4,
            minWidth: 20,
            height: 20,
            paddingHorizontal: 4,
            borderRadius: radius.full,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: featured ? colors.primary : colors.containerLowest,
            borderWidth: 1,
            borderColor: featured ? colors.primary : colors.outlineVariant,
          }}
        >
          <AppText
            variant='labelSm'
            align='center'
            style={{ color: featured ? colors.onPrimary : colors.onSurfaceVariant }}
          >
            {place}
          </AppText>
        </View>
      </View>

      <AppText variant='labelMd' align='center' numberOfLines={1}>
        {entry.name}
      </AppText>

      <AppText
        variant={featured ? "headlineLg" : "titleLg"}
        align='center'
        style={{ color: featured ? colors.primary : colors.onSurface }}
      >
        {entry.score}
      </AppText>
    </View>
  );
}
