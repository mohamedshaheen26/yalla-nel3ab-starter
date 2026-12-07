import { Link } from "expo-router";
import { Pressable, Text } from "react-native";

import { styles } from "./GuestStartActions.styles";

type GuestStartActionsProps = {
  playAsGuestLabel: string;
  loginLabel: string;
  note: string;
  disabled: boolean;
  onPlayAsGuest: () => void;
};

export function GuestStartActions({
  playAsGuestLabel,
  loginLabel,
  note,
  disabled,
  onPlayAsGuest,
}: GuestStartActionsProps) {
  return (
    <>
      <Pressable
        style={styles.primaryButton}
        onPress={onPlayAsGuest}
        disabled={disabled}
      >
        <Text style={styles.primaryText}>{playAsGuestLabel}</Text>
      </Pressable>

      <Link href='/(auth)/login' asChild>
        <Pressable style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>{loginLabel}</Text>
        </Pressable>
      </Link>

      <Text style={styles.note}>{note}</Text>
    </>
  );
}
