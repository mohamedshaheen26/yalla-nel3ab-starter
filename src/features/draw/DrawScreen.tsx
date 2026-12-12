import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";

import { useLeaveGuard } from "@/lib/useLeaveGuard";
import { useRoomClosed } from "@/lib/useRoomClosed";
import { useAuth } from "@/providers/AuthProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { advanceDrawRound, getDrawRoundContext } from "@/services/drawGuess";
import { leaveRoom } from "@/services/busComplete";
import { spacing } from "@/theme";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import { DrawView } from "./DrawView";
import { useDrawCanvas } from "./useDrawCanvas";
import { useDrawRound } from "./useDrawRound";

// The drawing round, for the drawer and for everyone guessing at it. One route
// for both, because they are looking at the same round: the drawer gets the word
// and the canvas, the others get the letter count, the canvas and the input.
export function DrawScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useLanguage();

  const {
    state,
    loading,
    error,
    remaining,
    pickSecondsLeft,
    feedback,
    busy,
    load,
    pick,
    swap,
    guess,
    finish,
  } = useDrawRound(id);

  const [roomId, setRoomId] = useState<string | null>(null);
  const [hostId, setHostId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void getDrawRoundContext(id)
      .then((context) => {
        if (!active) return;

        setRoomId(context.roomId);
        setHostId(context.hostId);
        setSessionId(context.sessionId);
      })
      .catch(() => {
        // The room only decides where the exit goes; the round still plays.
      });

    return () => {
      active = false;
    };
  }, [id]);

  const isDrawer = Boolean(state?.is_drawer);
  const isHost = Boolean(hostId && user?.id && hostId === user.id);
  const canDraw = Boolean(state && state.phase === "drawing" && state.is_drawer);

  const canvas = useDrawCanvas({ roundId: id, isDrawer, canDraw });

  useRoomClosed(roomId, "draw");

  // Nobody presses anything between drawings. The reveal sits for three seconds,
  // then the next drawer is put in front of his two words and everyone else
  // follows him; when the target was reached, the match goes to its results.
  const advancedRef = useRef(false);

  useEffect(() => {
    if (state?.phase !== "ended" || advancedRef.current) return;

    const matchOver = state.match_over;

    const timer = setTimeout(() => {
      advancedRef.current = true;

      if (matchOver) {
        if (sessionId) {
          router.replace({ pathname: "/final-results/[id]", params: { id: sessionId } });
        }
        return;
      }

      if (!roomId) return;

      void advanceDrawRound(roomId)
        .then((nextRoundId) => {
          if (nextRoundId) {
            router.replace({ pathname: "/draw/[id]", params: { id: nextRoundId } });
          }
        })
        .catch(() => {
          // The match ended under us, or somebody else advanced first: the poll
          // has the answer either way.
          advancedRef.current = false;
        });
    }, 3000);

    return () => clearTimeout(timer);
  }, [state?.phase, state?.match_over, roomId, sessionId]);

  const { asking, busy: leaving, requestLeave, cancel, confirm } = useLeaveGuard({
    enabled: Boolean(roomId) && state?.phase !== "ended",
    onLeave: async () => {
      if (roomId) await leaveRoom(roomId);
    },
  });

  const backToRoom = useCallback(() => {
    if (roomId) {
      router.replace({ pathname: "/room/[id]", params: { id: roomId } });
      return;
    }

    router.replace("/");
  }, [roomId]);

  const leaveDialog = (
    <ConfirmDialog
      visible={asking}
      icon='logout'
      title={t("leaveRoomTitle")}
      body={t("leaveRoundBody")}
      confirmLabel={t("leaveRoomYes")}
      cancelLabel={t("leaveRoomNo")}
      busy={leaving}
      onConfirm={confirm}
      onCancel={cancel}
    />
  );

  if (!state) {
    return (
      <>
        <Screen
          edges={["top"]}
          onRefresh={load}
          pinnedTop={<ScreenHeader title={t("drawGuess")} onBack={backToRoom} />}
        >
          <View style={{ padding: spacing.md, gap: spacing.md }}>
            <Card style={{ gap: spacing.sm, alignItems: "center" }}>
              <AppText variant='titleMd' align='center'>
                {loading ? t("loadingRound") : error || t("roundMissing")}
              </AppText>
              {loading ? null : (
                <Button label={t("retry")} variant='secondary' onPress={() => void load()} />
              )}
            </Card>
          </View>
        </Screen>
        {leaveDialog}
      </>
    );
  }

  return (
    <>
      <DrawView
        state={state}
        strokes={canvas.strokes}
        remaining={remaining}
        pickSecondsLeft={pickSecondsLeft}
        feedback={feedback}
        busy={busy}
        error={error}
        tooManyPoints={canvas.tooManyPoints}
        canvasStatus={canvas.status}
        currentUserId={user?.id}
        isHost={isHost}
        onPick={(index) => void pick(index)}
        onSwap={() => void swap()}
        onGuess={(text) => void guess(text)}
        onFinish={() => void finish(isHost ? "host_ended" : "drawer_ended")}
        onClear={canvas.clear}
        onErase={canvas.eraseLast}
        onBeginStroke={canvas.beginStroke}
        onExtendStroke={canvas.extendStroke}
        onEndStroke={canvas.endStroke}
        onBackToRoom={backToRoom}
        onRequestLeave={() => {
          requestLeave();
        }}
      />
      {leaveDialog}
    </>
  );
}
