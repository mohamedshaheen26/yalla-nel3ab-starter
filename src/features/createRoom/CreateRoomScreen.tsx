import { useLanguage } from "@/providers/LanguageProvider";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { CategoryPicker } from "./components/CategoryPicker";
import { GameOptionRow } from "./components/GameOptionRow";
import { RoundEndModePicker } from "./components/RoundEndModePicker";
import { styles } from "./createRoom.styles";
import { useCreateRoom } from "./useCreateRoom";

export function CreateRoomScreen() {
  const { t } = useLanguage();

  const {
    selected,
    setSelected,
    endMode,
    setEndMode,
    categoryIds,
    loading,
    options,
    toggleCategory,
    handleCreateRoom,
  } = useCreateRoom();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("createRoom")}</Text>
      <Text style={styles.sub}>{t("chooseGame")}</Text>

      {options.map((item) => (
        <GameOptionRow
          key={item.id}
          option={item}
          selected={selected === item.id}
          onPress={() => setSelected(item.id)}
        />
      ))}

      <Text style={styles.settingLabel}>الجولة تخلص إمتى؟</Text>

      <RoundEndModePicker endMode={endMode} onChange={setEndMode} />

      <Text style={styles.settingLabel}>الفئات اللي هتلعبها</Text>

      <CategoryPicker categoryIds={categoryIds} onToggle={toggleCategory} />

      <Text style={styles.footnote}>لازم تختار فئة واحدة على الأقل</Text>

      <Pressable
        style={[styles.primary, loading && styles.disabled]}
        onPress={handleCreateRoom}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color='#fff' />
        ) : (
          <Text style={styles.primaryText}>{t("createRoom")}</Text>
        )}
      </Pressable>

      <Text style={styles.footnote}>{t("roomMvpNote")}</Text>
    </View>
  );
}
