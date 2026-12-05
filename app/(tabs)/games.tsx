import { useLanguage, type TranslationKey } from "@/providers/LanguageProvider";
import { colors } from "@/theme";
import { ScrollView, StyleSheet, Text, View } from "react-native";

type GameItem = {
  icon: string;
  title: TranslationKey;
  desc: TranslationKey;
};

const games: GameItem[] = [
  { icon: "🚌", title: "busComplete", desc: "busDesc" },
  { icon: "🕵️", title: "spy", desc: "spyDesc" },
  { icon: "🎨", title: "drawGuess", desc: "drawDesc" },
  { icon: "🧠", title: "trivia", desc: "triviaDesc" },
  { icon: "🎭", title: "mafia", desc: "mafiaDesc" },
];

export default function GamesScreen() {
  const { t } = useLanguage();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{t("gamesLibrary")}</Text>

      {games.map((game) => (
        <View key={game.title} style={styles.card}>
          <Text style={styles.icon}>{game.icon}</Text>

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
  icon: { fontSize: 30 },
  title: { color: colors.text, fontWeight: "800", fontSize: 16 },
  desc: { color: colors.muted, marginTop: 4, fontSize: 12 },
  badge: { color: colors.primary, fontSize: 11, fontWeight: "800" },
});
