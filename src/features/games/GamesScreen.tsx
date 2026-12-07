import { ScrollView, Text } from "react-native";

import { useLanguage } from "@/providers/LanguageProvider";

import { GameCard } from "./components/GameCard";
import { GAMES } from "./games";
import { styles } from "./games.styles";

export function GamesScreen() {
  const { t } = useLanguage();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>{t("gamesLibrary")}</Text>

      {GAMES.map((game) => (
        <GameCard
          key={game.title}
          game={game}
          title={t(game.title)}
          desc={t(game.desc)}
          badge={t("soon")}
        />
      ))}
    </ScrollView>
  );
}
