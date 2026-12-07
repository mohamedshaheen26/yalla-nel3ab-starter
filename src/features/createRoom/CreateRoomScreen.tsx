import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { BUS_CATEGORIES } from "@/constants/busCategories";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge, Chip } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen, Section } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";
import { Segmented } from "@/ui/Segmented";
import { Stepper } from "@/ui/Stepper";
import { AddCategoryRow, CustomCategoryChip } from "@/ui/CustomCategory";

import { useCreateRoom } from "./useCreateRoom";

export function CreateRoomScreen() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const {
    selected,
    setSelected,
    endMode,
    setEndMode,
    durationSeconds,
    setDurationSeconds,
    categoryIds,
    customCategories,
    loading,
    error,
    toggleCategory,
    addCustomCategory,
    removeCustomCategory,
    handleCreateRoom,
  } = useCreateRoom();

  const [newCategory, setNewCategory] = useState("");

  const handleAddCategory = () => {
    if (addCustomCategory(newCategory)) setNewCategory("");
  };

  return (
    <Screen scroll edges={["top"]}>
      <ScreenHeader
        title={t("createRoom")}
        subtitle={t("chooseGame")}
        onBack={() => router.back()}
      />

      <View style={{ padding: spacing.md, gap: spacing.lg }}>
        <Section title={t("popularGames")}>
          <GameOption
            title={t("busComplete")}
            desc={t("busDesc")}
            icon='directions-bus'
            selected={selected === "bus_complete"}
            onPress={() => setSelected("bus_complete")}
          />
          <GameOption
            title={t("spy")}
            desc={t("spyDesc")}
            icon='visibility-off'
            soon
          />
        </Section>

        <Section title={t("roundEndMode")} hint={t("roundEndHint")}>
          <Segmented
            value={endMode}
            onChange={setEndMode}
            options={[
              { value: "timer", label: t("endByTimer"), icon: "timer" },
              { value: "bus", label: t("endByBus"), icon: "directions-bus" },
              { value: "both", label: t("endByBoth"), icon: "bolt" },
            ]}
          />
          <AppText variant='labelSm' tone='muted'>
            {endMode === "timer"
              ? t("endByTimerHint")
              : endMode === "bus"
                ? t("endByBusHint")
                : t("endByBothHint")}
          </AppText>
        </Section>

        <Section title={t("roundDuration")} hint={t("roundDurationHint")}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" }}>
            <AppText variant='bodyMd' tone='muted'>
              {t("secondsShort")}
            </AppText>
            <Stepper
              value={durationSeconds}
              onChange={setDurationSeconds}
              min={15}
              max={300}
              step={15}
              suffix={t("secondsShort")}
            />
          </View>
        </Section>

        <Section title={t("categoriesTitle")} hint={t("categoriesHint")}>
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
            {BUS_CATEGORIES.map((category) => (
              <Chip
                key={category.id}
                label={category.label}
                selected={categoryIds.includes(category.id)}
                onPress={() => toggleCategory(category.id)}
              />
            ))}
          </View>
          {customCategories.length > 0 ? (
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
              {customCategories.map((category) => (
                <CustomCategoryChip
                  key={category.id}
                  label={category.label}
                  onRemove={() => removeCustomCategory(category.id)}
                />
              ))}
            </View>
          ) : null}

          <AddCategoryRow
            value={newCategory}
            placeholder={t("newCategoryPlaceholder")}
            addLabel={t("addCategory")}
            onChange={setNewCategory}
            onAdd={handleAddCategory}
          />

          <AppText variant='labelSm' tone='muted'>
            {t("customCategoriesHint")}
          </AppText>

          <AppText variant='labelSm' tone='muted'>
            {t("categoriesSelectedCount", { count: categoryIds.length })}
          </AppText>
        </Section>

        <InlineError message={error} />

        <View style={{ gap: spacing.sm }}>
          <Button
            label={t("createRoom")}
            icon='add'
            loading={loading}
            onPress={handleCreateRoom}
          />
          <AppText variant='labelSm' tone='muted' align='center'>
            {t("roomMvpNote")}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

function GameOption({
  title,
  desc,
  icon,
  selected,
  soon,
  onPress,
}: {
  title: string;
  desc: string;
  icon: Parameters<typeof Icon>[0]["name"];
  selected?: boolean;
  soon?: boolean;
  onPress?: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Card
      padded={false}
      emphasis={selected}
      style={{ opacity: soon ? 0.6 : 1 }}
    >
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          gap: spacing.md,
          padding: spacing.md,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.md,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: selected ? colors.primary : colors.container,
          }}
        >
          <Icon name={icon} size={22} color={selected ? colors.onPrimary : colors.onSurfaceVariant} />
        </View>

        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant='titleMd'>{title}</AppText>
          <AppText variant='labelSm' tone='muted' numberOfLines={2}>
            {desc}
          </AppText>
        </View>

        {soon ? (
          <Badge label={t("soon")} tone='muted' />
        ) : selected ? (
          <Badge label={t("chosen")} tone='success' />
        ) : (
          <Button
            label={t("chooseGame")}
            variant='secondary'
            fullWidth={false}
            onPress={onPress}
            style={{ minWidth: 92, minHeight: 40 }}
          />
        )}
      </View>
    </Card>
  );
}
