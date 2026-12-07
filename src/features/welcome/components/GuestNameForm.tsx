import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";

import { colors } from "@/theme";

import { MAX_NAME_LENGTH } from "@/constants/welcome";

import { styles } from "./GuestNameForm.styles";

type GuestNameFormProps = {
  title: string;
  hint: string;
  placeholder: string;
  submitLabel: string;
  skipLabel: string;
  name: string;
  error: string;
  busy: boolean;
  onChangeName: (value: string) => void;
  onSubmit: () => void;
  onSkip: () => void;
};

export function GuestNameForm({
  title,
  hint,
  placeholder,
  submitLabel,
  skipLabel,
  name,
  error,
  busy,
  onChangeName,
  onSubmit,
  onSkip,
}: GuestNameFormProps) {
  return (
    <View style={styles.form}>
      <Text style={styles.nameTitle}>{title}</Text>
      <Text style={styles.nameHint}>{hint}</Text>

      <TextInput
        value={name}
        onChangeText={onChangeName}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={[styles.nameInput, error !== "" && styles.nameInputError]}
        maxLength={MAX_NAME_LENGTH}
        autoFocus
        returnKeyType='go'
        onSubmitEditing={onSubmit}
      />

      {error !== "" && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.primaryButton} onPress={onSubmit} disabled={busy}>
        {busy ? (
          <ActivityIndicator color='#fff' />
        ) : (
          <Text style={styles.primaryText}>{submitLabel}</Text>
        )}
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={onSkip}
        disabled={busy}
      >
        <Text style={styles.secondaryText}>{skipLabel}</Text>
      </Pressable>
    </View>
  );
}
