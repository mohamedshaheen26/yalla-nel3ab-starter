import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useLanguage, type TranslationKey } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import type { ComponentProps } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type GameItem = {
  icon: IconName;
  title: TranslationKey;
  desc: TranslationKey;
};

const games: GameItem[] = [
  { icon: "bus", title: "busComplete", desc: "busDesc" },
  { icon: "incognito", title: "spy", desc: "spyDesc" },
  { icon: "palette", title: "drawGuess", desc: "drawDesc" },
  { icon: "brain", title: "trivia", desc: "triviaDesc" },
  { icon: "drama-masks", title: "mafia", desc: "mafiaDesc" },
];

export default function GamesScreen() {
  const { t } = useLanguage();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{t("gamesLibrary")}</Text>

      {games.map((game) => (
        <View key={game.title} style={styles.card}>
          <MaterialCommunityIcons
            name={game.icon}
            size={30}
            color={colors.text}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{t(game.title)}</Text>
            <Text style={styles.desc}>{t(game.desc)}</Text>
          </View>

          <Text style={styles.badge}>{t("soon")}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 14,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  heading: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderColor: colors.border,
    borderWidth: 1,
  },
  title: { color: colors.text, fontWeight: "800", fontSize: 16 },
  desc: { color: colors.muted, marginTop: 4, fontSize: 12 },
  badge: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});
