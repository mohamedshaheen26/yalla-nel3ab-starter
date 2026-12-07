import { Text, TextInput, View } from "react-native";

import { colors } from "@/theme";

import { styles } from "../game.styles";

export function CategoryInput({
  label,
  value,
  letter,
  editable,
  onChange,
}: {
  label: string;
  value: string;
  letter: string;
  editable: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.inputCard}>
      <Text style={styles.inputLabel}>{label}</Text>

      <TextInput
        value={value}
        onChangeText={onChange}
        editable={editable}
        placeholder={`اكتب ${label} بحرف ${letter}`}
        placeholderTextColor={colors.muted}
        style={styles.input}
        textAlign='right'
      />
    </View>
  );
}
