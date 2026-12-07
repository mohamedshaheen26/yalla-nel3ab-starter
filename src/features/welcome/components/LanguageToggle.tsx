import { Pressable, Text } from "react-native";

import { styles } from "./LanguageToggle.styles";

type LanguageToggleProps = {
  label: string;
  onPress: () => void;
};

export function LanguageToggle({ label, onPress }: LanguageToggleProps) {
  return (
    <Pressable onPress={onPress} style={styles.lang}>
      <Text style={styles.langText}>{label}</Text>
    </Pressable>
  );
}
