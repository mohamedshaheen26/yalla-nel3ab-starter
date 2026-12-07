import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text, View, type ColorValue } from "react-native";

import { TAB_ICONS, type TabName } from "@/constants/tabs";

import { styles } from "../tabBar.styles";

// The built-in tab label is squeezed to a few pixels tall on web, which clips
// it, so the icon and the label are drawn together as one tab icon instead.
export function TabItem({
  name,
  label,
  color,
}: {
  name: TabName;
  label: string;
  color: ColorValue;
}) {
  return (
    <View style={styles.item}>
      <MaterialCommunityIcons
        name={TAB_ICONS[name]}
        size={20}
        color={color as string}
      />

      <Text numberOfLines={1} style={[styles.label, { color }]}>
        {label}
      </Text>
    </View>
  );
}
