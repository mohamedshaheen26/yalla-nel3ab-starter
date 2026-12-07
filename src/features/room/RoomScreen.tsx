import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { normalizeCategoryIds } from "@/lib/categories";
import { useLanguage } from "@/providers/LanguageProvider";
import { setRoomRoundCategories, setRoomRoundEndMode } from "@/services/rooms";
import type { BusCategoryId } from "@/types/bus";
import type { RoundEndMode } from "@/types/room";

import { RoomView } from "./RoomView";
import { useRoom } from "./useRoom";

const noop = () => {};

export function RoomScreen() {
  const { t } = useLanguage();
  const {
    user,
    room,
    players,
    loading,
    actionLoading,
    error,
    kicked,
    currentPlayer,
    isHost,
    allReady,
    loadRoom,
    handleToggleReady,
    handleStartGame,
    handleStartNextRound,
    handleLeaveRoom,
    handleKickPlayer,
  } = useRoom();

  const [endMode, setEndMode] = useState<RoundEndMode>("both");
  const [categoryIds, setCategoryIds] = useState<BusCategoryId[]>(
    normalizeCategoryIds(null),
  );
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  // Follow the room's stored settings whenever the room changes.
  useEffect(() => {
    if (!room) return;

    setEndMode(room.round_end_mode ?? "both");
    setCategoryIds(normalizeCategoryIds(room.round_categories));
  }, [room]);

  const changeEndMode = useCallback(
    async (mode: RoundEndMode) => {
      if (!room || settingsSaving) return;

      const previous = endMode;

      setEndMode(mode);
      setSettingsSaving(true);
      setSettingsError("");

      try {
        await setRoomRoundEndMode(room.id, mode);
      } catch (err) {
        // Put the switch back rather than showing a setting the room does not
        // actually have.
        setEndMode(previous);
        setSettingsError(t("tryAgain"));
        console.warn("Could not save the round end mode:", err);
      } finally {
        setSettingsSaving(false);
      }
    },
    [room, endMode, settingsSaving, t],
  );

  const toggleCategory = useCallback(
    async (id: BusCategoryId) => {
      if (!room || settingsSaving) return;

      // A round needs at least one category, so the last one stays.
      if (categoryIds.includes(id) && categoryIds.length === 1) return;

      const next = categoryIds.includes(id)
        ? categoryIds.filter((categoryId) => categoryId !== id)
        : [...categoryIds, id];

      const previous = categoryIds;

      setCategoryIds(normalizeCategoryIds(next));
      setSettingsSaving(true);
      setSettingsError("");

      try {
        await setRoomRoundCategories(room.id, next);
      } catch (err) {
        setCategoryIds(previous);
        setSettingsError(t("tryAgain"));
        console.warn("Could not save the round categories:", err);
      } finally {
        setSettingsSaving(false);
      }
    },
    [room, categoryIds, settingsSaving, t],
  );

  const copyLink = useCallback(async () => {
    if (!room) return;

    const link = `https://el3abha.app/join/${room.code}`;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(link);
      }
    } catch {
      // Clipboard access can be blocked; the code is on screen either way.
    }

    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  }, [room]);

  const goHome = useCallback(() => router.replace("/"), []);

  if (!room) {
    return (
      <RoomView
        room={null}
        players={[]}
        isHost={false}
        allReady={false}
        actionLoading={false}
        error={loading ? t("loadingRoom") : error || t("roomMissing")}
        kicked={kicked}
        endMode={endMode}
        categoryIds={categoryIds}
        settingsSaving={false}
        linkCopied={false}
        onChangeEndMode={noop}
        onToggleCategory={noop}
        onToggleReady={noop}
        onStartGame={noop}
        onStartNextRound={noop}
        onLeave={goHome}
        onKick={noop}
        onRefresh={loadRoom}
        onCopyLink={noop}
        onBackHome={goHome}
      />
    );
  }

  return (
    <RoomView
      room={room}
      players={players}
      currentUserId={user?.id}
      isHost={isHost}
      currentPlayer={currentPlayer}
      allReady={allReady}
      actionLoading={actionLoading}
      error={[error, settingsError].filter(Boolean).join(" • ")}
      kicked={kicked}
      endMode={endMode}
      categoryIds={categoryIds}
      settingsSaving={settingsSaving}
      linkCopied={linkCopied}
      onChangeEndMode={changeEndMode}
      onToggleCategory={toggleCategory}
      onToggleReady={handleToggleReady}
      onStartGame={handleStartGame}
      onStartNextRound={handleStartNextRound}
      onLeave={handleLeaveRoom}
      onKick={handleKickPlayer}
      onRefresh={loadRoom}
      onCopyLink={copyLink}
      onBackHome={goHome}
    />
  );
}
