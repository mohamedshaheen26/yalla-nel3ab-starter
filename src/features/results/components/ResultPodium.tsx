import { View } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Avatar } from "@/ui/Avatar";
import { Icon } from "@/ui/Icon";

export type PodiumEntry = {
  userId: string;
  name: string;
  score: number;
};

// The top three of a round, first place in the middle and tallest, the way the
// design draws it.
export function ResultPodium({ entries }: { entries: PodiumEntry[] }) {
  const [first, second, third] = entries;

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: spacing.sm,
      }}
    >
      {second ? <PodiumColumn entry={second} place={2} height={100} /> : <View style={{ width: 88 }} />}
      {first ? <PodiumColumn entry={first} place={1} height={120} /> : null}
      {third ? <PodiumColumn entry={third} place={3} height={84} /> : <View style={{ width: 88 }} />}
    </View>
  );
}

function PodiumColumn({
  entry,
  place,
  height,
}: {
  entry: PodiumEntry;
  place: 1 | 2 | 3;
  height: number;
}) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const medal = place === 1 ? colors.gold : place === 2 ? colors.silver : colors.bronze;
  const label =
    place === 1 ? t("rankFirst") : place === 2 ? t("rankSecond") : t("rankThird");

  return (
    <View style={{ width: 96, alignItems: "center", gap: spacing.xs }}>
      <Avatar size={place === 1 ? 56 : 44} emphasis={place === 1} />

      <AppText variant='labelMd' align='center' numberOfLines={1}>
        {entry.name}
      </AppText>

      <View
        style={{
          width: "100%",
          height,
          borderTopLeftRadius: radius.md,
          borderTopRightRadius: radius.md,
          backgroundColor: colors.container,
          borderWidth: 1,
          borderColor: place === 1 ? medal : colors.outlineVariant,
          alignItems: "center",
          justifyContent: "flex-start",
          paddingVertical: spacing.sm,
          gap: 2,
        }}
      >
        <Icon name='emoji-events' size={20} color={medal} />
        <AppText variant='monoMd' align='center' style={{ color: medal }}>
          {entry.score}
        </AppText>
        <AppText variant='labelSm' align='center' tone='muted'>
          {label}
        </AppText>
      </View>
    </View>
  );
}
