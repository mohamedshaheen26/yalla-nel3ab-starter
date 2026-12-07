import { Pressable, TextInput, View } from "react-native";

import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Icon } from "@/ui/Icon";

// A category the host typed himself: the label plus a way to drop it again.
export function CustomCategoryChip({
  label,
  onRemove,
  disabled,
}: {
  label: string;
  onRemove?: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: "row-reverse",
        alignItems: "center",
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: colors.secondary,
        backgroundColor: colors.containerLow,
      }}
    >
      <AppText variant='labelMd'>{label}</AppText>
      {onRemove ? (
        <Pressable
          accessibilityRole='button'
          accessibilityLabel={label}
          hitSlop={8}
          disabled={disabled}
          onPress={onRemove}
        >
          <Icon name='close' size={14} tone='muted' />
        </Pressable>
      ) : null}
    </View>
  );
}

// The "add a category" row shared by the room setup screen and the room itself.
export function AddCategoryRow({
  value,
  placeholder,
  addLabel,
  disabled,
  onChange,
  onAdd,
}: {
  value: string;
  placeholder: string;
  addLabel: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onAdd: () => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm, width: "100%" }}>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.onSurfaceVariant}
        maxLength={30}
        editable={!disabled}
        returnKeyType='done'
        onSubmitEditing={onAdd}
        style={{
          flex: 1,
          minWidth: 0,
          height: 44,
          paddingHorizontal: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
          backgroundColor: colors.containerLowest,
          color: colors.onSurface,
          textAlign: "right",
          fontSize: 15,
        }}
      />
      <Button
        label={addLabel}
        variant='secondary'
        icon='add'
        fullWidth={false}
        disabled={disabled || value.trim().length === 0}
        onPress={onAdd}
        style={{ minWidth: 84, minHeight: 44, flexShrink: 0 }}
      />
    </View>
  );
}
