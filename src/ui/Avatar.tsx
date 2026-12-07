import { Image, View } from "react-native";

import { Icon } from "@/ui/Icon";
import { radius } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";

// The four avatars the design ships. They are stored on the profile as the key
// ("avatar-2"), so a saved choice survives a redeploy without a URL to host.
export const AVATARS = [
  { key: "avatar-1", source: require("../../assets/stitch/avatar-1.png"), label: "أفاتار 1" },
  { key: "avatar-2", source: require("../../assets/stitch/avatar-2.png"), label: "أفاتار 2" },
  { key: "avatar-3", source: require("../../assets/stitch/avatar-3.png"), label: "أفاتار 3" },
  { key: "avatar-4", source: require("../../assets/stitch/avatar-4.png"), label: "أفاتار 4" },
] as const;

export type AvatarKey = (typeof AVATARS)[number]["key"];

export function isAvatarKey(value: unknown): value is AvatarKey {
  return AVATARS.some((avatar) => avatar.key === value);
}

export function avatarSource(key: string | null | undefined) {
  return AVATARS.find((avatar) => avatar.key === key)?.source;
}

export function Avatar({
  avatarKey,
  size = 40,
  bordered,
  emphasis,
}: {
  avatarKey?: string | null;
  size?: number;
  bordered?: boolean;
  emphasis?: boolean;
}) {
  const { colors } = useTheme();
  const source = avatarSource(avatarKey);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.full,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.container,
        borderWidth: emphasis ? 2 : bordered ? 1 : 0,
        borderColor: emphasis ? colors.primary : colors.outlineVariant,
      }}
    >
      {source ? (
        <Image source={source} style={{ width: "100%", height: "100%" }} resizeMode='cover' />
      ) : (
        <Icon name='person' size={size * 0.55} tone='muted' />
      )}
    </View>
  );
}
