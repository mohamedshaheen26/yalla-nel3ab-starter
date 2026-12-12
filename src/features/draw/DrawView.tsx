import { useMemo, useState } from "react";
import { Modal, PanResponder, Pressable, TextInput, View, type LayoutChangeEvent } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Badge } from "@/ui/Chip";
import { Icon } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";
import { ScreenHeader } from "@/ui/ScreenHeader";

import type { DrawRoundState } from "@/services/drawGuess";
import type { Stroke } from "./useDrawCanvas";

export type DrawViewProps = {
  state: DrawRoundState;
  strokes: Stroke[];
  remaining: number;
  pickSecondsLeft: number;
  feedback: string;
  busy: boolean;
  error?: string;
  tooManyPoints: boolean;
  canvasStatus: "connecting" | "joined" | "error";
  currentUserId?: string;
  isHost: boolean;
  onPick: (index: number) => void;
  onSwap: () => void;
  onGuess: (text: string) => void;
  onFinish: () => void;
  onClear: () => void;
  onErase: () => void;
  onBeginStroke: (x: number, y: number, color: string, width: number) => void;
  onExtendStroke: (x: number, y: number) => void;
  onEndStroke: () => void;
  onBackToRoom: () => void;
  onRequestLeave: () => void;
};

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export function DrawView(props: DrawViewProps) {
  const { state, remaining, pickSecondsLeft, busy } = props;
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();

  const choosing = state.phase === "choosing";
  const ended = state.phase === "ended";

  const target = state.win_target;
  const leader = state.leader_points;

  return (
    <Screen
      scroll={isDesktop}
      edges={["top"]}
      pinnedTop={
        isDesktop ? undefined : <ScreenHeader title={t("drawGuess")} onBack={props.onRequestLeave} />
      }
    >
      <View style={{ padding: spacing.md, gap: spacing.md }}>
        {/* The race, not a round number: the design has no round counter. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Badge label={`${t("drawTarget")} ${target}`} tone='muted' />
          <AppText variant='labelMd' tone='muted'>
            {`${leader}/${target}`}
          </AppText>
          <View style={{ flex: 1 }} />
          {choosing ? (
            <Badge label={clock(pickSecondsLeft)} tone='warning' />
          ) : (
            <Badge label={clock(remaining)} tone='warning' />
          )}
        </View>

        <>
            {choosing ? null : <WordCard state={state} />}

            <CanvasArea {...props} />

            {!choosing && (state.is_drawer || (props.isHost && !ended)) ? (
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                <Button
                  label={t("drawEraser")}
                  variant='secondary'
                  icon='auto-fix-high'
                  disabled={!state.is_drawer || ended}
                  onPress={props.onErase}
                />
                <Button
                  label={t("drawClear")}
                  variant='secondary'
                  icon='delete-sweep'
                  disabled={!state.is_drawer || ended}
                  onPress={props.onClear}
                />
                <View style={{ flex: 1 }} />
                {!ended ? (
                  <Button
                    label={state.is_drawer ? t("drawFinish") : t("drawEndByHost")}
                    onPress={props.onFinish}
                    loading={busy}
                  />
                ) : null}
              </View>
            ) : null}

            {props.canvasStatus !== "joined" ? (
              <AppText variant='labelMd' tone='muted'>
                {t("drawReconnecting")}
              </AppText>
            ) : null}

            {props.tooManyPoints ? (
              <AppText variant='labelMd' tone='muted'>
                {t("drawCanvasFull")}
              </AppText>
            ) : null}

            <Players state={state} currentUserId={props.currentUserId} />

            {!choosing && !state.is_drawer && !ended ? (
              <GuessBox {...props} />
            ) : (
              <Feed state={state} />
            )}

            {ended ? (
              state.match_over ? (
                <MatchResult state={state} onBackToRoom={props.onBackToRoom} />
              ) : (
                <Card style={{ gap: spacing.xs }}>
                  <AppText variant='titleMd'>
                    {state.word ? `${t("drawTheWordWas")} ${state.word}` : t("drawNoWord")}
                  </AppText>
                  {state.winner ? (
                    <AppText variant='bodyMd' tone='muted'>
                      {`${state.winner.name} +${state.winner.points}`}
                    </AppText>
                  ) : (
                    <AppText variant='bodyMd' tone='muted'>
                      {t("drawNobodyGuessed")}
                    </AppText>
                  )}
                  <AppText variant='labelMd' tone='muted'>
                    {t("drawGoingToResults")}
                  </AppText>
                </Card>
              )
            ) : null}
        </>

        <InlineError message={props.error} />
      </View>

      <Modal
        transparent
        visible={choosing}
        animationType='fade'
        onRequestClose={() => {
          // Back does not close the pick: the round is waiting on it.
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.55)",
            justifyContent: "center",
            padding: spacing.lg,
          }}
        >
          <Card style={{ gap: spacing.md }}>
            {state.is_drawer ? (
              <PickWords {...props} />
            ) : (
              <WaitingForPick name={state.drawer.name ?? t("player")} />
            )}
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

function PickWords(props: DrawViewProps) {
  const { state, busy, pickSecondsLeft } = props;
  const { t } = useLanguage();
  const { colors } = useTheme();
  const candidates = state.candidates ?? [];

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: 2 }}>
        <AppText variant='headlineMd'>{t("drawYourTurn")}</AppText>
        <AppText variant='bodyMd' tone='muted'>
          {t("drawPickHint")}
        </AppText>
      </View>

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Badge label={clock(pickSecondsLeft)} tone='warning' />
      </View>

      {candidates.map((candidate, index) => (
        <Pressable
          key={candidate.normalized}
          onPress={() => props.onPick(index + 1)}
          disabled={busy}
          style={{
            borderWidth: 1,
            borderColor: colors.outlineVariant,
            borderRadius: radius.xl,
            backgroundColor: colors.surface,
            padding: spacing.md,
            gap: 2,
          }}
        >
          <AppText variant='labelMd' tone='muted'>
            {candidate.category} · {t("drawLetters", { count: candidate.normalized.length })}
          </AppText>
          <AppText variant='headlineMd'>{candidate.word}</AppText>
        </Pressable>
      ))}

      <Button
        label={t("drawSwap")}
        variant='secondary'
        icon='refresh'
        disabled={!state.can_swap || busy}
        onPress={props.onSwap}
      />

      <AppText variant='labelMd' tone='muted'>
        {t("drawAutoPickNote")}
      </AppText>
    </View>
  );
}

function WaitingForPick({ name }: { name: string }) {
  const { t } = useLanguage();

  return (
    <Card style={{ gap: spacing.sm, alignItems: "center" }}>
      <Icon name='brush' size={28} tone='muted' />
      <AppText variant='titleMd' align='center'>
        {t("drawWaitingForPick", { name })}
      </AppText>
      <AppText variant='bodyMd' tone='muted' align='center'>
        {t("drawSpeedHint")}
      </AppText>
    </Card>
  );
}

function WordCard({ state }: { state: DrawRoundState }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: 2, alignItems: "center" }}>
      {state.is_drawer && state.word ? (
        <>
          <AppText variant='labelMd' tone='muted'>
            {t("drawWordIs")}
          </AppText>
          <AppText variant='headlineMd'>{state.word}</AppText>
          <AppText variant='labelMd' tone='muted'>
            {t("drawLetters", { count: state.letter_count ?? 0 })}
          </AppText>
        </>
      ) : (
        <>
          <AppText variant='labelMd' tone='muted'>
            {state.category ?? ""}
          </AppText>
          <AppText variant='headlineMd' style={{ color: colors.accentText }}>
            {"• ".repeat(state.letter_count ?? 0).trim()}
          </AppText>
        </>
      )}
    </Card>
  );
}

function CanvasArea(props: DrawViewProps) {
  const { state, strokes, onBeginStroke, onExtendStroke, onEndStroke } = props;
  const { colors } = useTheme();
  const [size, setSize] = useState({ width: 0, height: 0 });

  const canDraw = state.is_drawer && state.phase === "drawing";

  const toGrid = (x: number, y: number) => {
    if (size.width <= 0 || size.height <= 0) return null;

    return [
      Math.max(0, Math.min(1000, Math.round((x / size.width) * 1000))),
      Math.max(0, Math.min(1000, Math.round((y / size.height) * 1000))),
    ] as const;
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => canDraw,
        onMoveShouldSetPanResponder: () => canDraw,
        onPanResponderGrant: (event) => {
          const point = toGrid(event.nativeEvent.locationX, event.nativeEvent.locationY);

          if (point) onBeginStroke(point[0], point[1], colors.onSurface, 4);
        },
        onPanResponderMove: (event) => {
          const point = toGrid(event.nativeEvent.locationX, event.nativeEvent.locationY);

          if (point) onExtendStroke(point[0], point[1]);
        },
        onPanResponderRelease: () => onEndStroke(),
        onPanResponderTerminate: () => onEndStroke(),
      }),
    // toGrid reads size, which is state, so both are dependencies.
    [canDraw, size.width, size.height, onBeginStroke, onExtendStroke, onEndStroke, colors.onSurface],
  );

  const pathFor = (stroke: Stroke) => {
    if (stroke.p.length < 4 || size.width <= 0) return "";

    let d = `M ${(stroke.p[0] / 1000) * size.width} ${(stroke.p[1] / 1000) * size.height}`;

    for (let i = 2; i + 1 < stroke.p.length; i += 2) {
      d += ` L ${(stroke.p[i] / 1000) * size.width} ${(stroke.p[i + 1] / 1000) * size.height}`;
    }

    return d;
  };

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;

    setSize({ width, height });
  };

  return (
    <View
      onLayout={onLayout}
      {...pan.panHandlers}
      style={{
        height: 360,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        backgroundColor: colors.surface,
        overflow: "hidden",
      }}
    >
      {size.width > 0 ? (
        <Svg width={size.width} height={size.height} pointerEvents='none'>
          {strokes.map((stroke) => (
            <Path
              key={stroke.k}
              d={pathFor(stroke)}
              stroke={stroke.c}
              strokeWidth={stroke.w}
              fill='none'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

// The end of a match: who won, and the whole table with the target beside it.
// There is no separate results screen for a draw match; the round screen is where
// the drawing ends, so it is where the match ends too.
function MatchResult({
  state,
  onBackToRoom,
}: {
  state: DrawRoundState;
  onBackToRoom: () => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const winner = state.standings[0];

  return (
    <Card style={{ gap: spacing.sm }}>
      <AppText variant='headlineMd' align='center'>
        {winner ? t("drawMatchWon", { name: winner.name }) : t("drawMatchOver")}
      </AppText>
      <AppText variant='labelMd' tone='muted' align='center'>
        {`${t("drawTarget")} ${state.win_target}`}
      </AppText>

      {state.standings.map((player, index) => (
        <View
          key={player.user_id}
          style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}
        >
          <AppText variant='labelMd' tone='muted'>
            {index + 1}
          </AppText>
          <AppText variant='bodyMd' style={{ flexShrink: 1 }} numberOfLines={1}>
            {player.name}
          </AppText>
          <View style={{ flex: 1 }} />
          <AppText variant='labelMd' style={{ color: colors.accentText }}>
            {player.points}
          </AppText>
        </View>
      ))}

      <AppText variant='labelMd' tone='muted' align='center'>
        {t("drawGoingToResults")}
      </AppText>
    </Card>
  );
}

function Players({ state, currentUserId }: { state: DrawRoundState; currentUserId?: string }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  const guessed = new Set(
    state.guesses.filter((guess) => guess.result === "correct").map((guess) => guess.user_id),
  );

  return (
    <Card style={{ gap: spacing.xs }}>
      <AppText variant='titleMd'>{`${t("drawPlayers")} (${state.standings.length})`}</AppText>

      {state.standings.map((player) => {
        const drawing = player.user_id === state.drawer.user_id;
        const mine = player.user_id === currentUserId;

        return (
          <View
            key={player.user_id}
            style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}
          >
            <AppText variant='bodyMd' style={{ flexShrink: 1 }} numberOfLines={1}>
              {mine ? `${player.name} (${t("you")})` : player.name}
            </AppText>
            {drawing ? <Badge label={t("drawDrawingNow")} tone='success' /> : null}
            {guessed.has(player.user_id) ? (
              <Badge label={`+${state.points.guesser_points}`} tone='success' />
            ) : null}
            <View style={{ flex: 1 }} />
            <AppText variant='labelMd' style={{ color: colors.accentText }}>
              {player.points}
            </AppText>
          </View>
        );
      })}
    </Card>
  );
}

function Feed({ state }: { state: DrawRoundState }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  if (state.guesses.length === 0) return null;

  return (
    <Card style={{ gap: spacing.xs }}>
      <AppText variant='titleMd'>{t("drawGuesses")}</AppText>
      {state.guesses.slice(-6).map((guess, index) => (
        <View key={`${guess.user_id}-${guess.at}-${index}`} style={{ flexDirection: "row", gap: spacing.xs }}>
          <AppText variant='labelMd' tone='muted'>
            {guess.name}:
          </AppText>
          <AppText
            variant='bodyMd'
            style={{ color: guess.result === "correct" ? colors.success : colors.onSurface }}
          >
            {guess.result === "correct"
              ? t("drawGuessedIt")
              : guess.text ?? ""}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

function GuessBox(props: DrawViewProps) {
  const { state, feedback, onGuess } = props;
  const { t } = useLanguage();
  const { colors } = useTheme();
  const [text, setText] = useState("");

  if (state.my_result === "correct") {
    return (
      <Card style={{ gap: spacing.xs, alignItems: "center" }}>
        <AppText variant='titleMd'>{t("drawYouGuessedIt")}</AppText>
      </Card>
    );
  }

  const hint =
    feedback === "close"
      ? t("drawVeryClose")
      : feedback === "wrong"
        ? t("drawWrong")
        : feedback === "slow"
          ? t("drawTooFast")
          : feedback === "limit"
            ? t("drawTooMany")
            : "";

  const submit = () => {
    const value = text.trim();

    if (!value) return;

    setText("");
    onGuess(value);
  };

  return (
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          placeholder={t("drawGuessPlaceholder")}
          placeholderTextColor={colors.onSurfaceVariant}
          returnKeyType='send'
          style={{
            flex: 1,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: feedback === "close" ? colors.warning : colors.outlineVariant,
            color: colors.onSurface,
          }}
        />
        <Button label={t("drawSend")} onPress={submit} />
      </View>
      {hint ? (
        <AppText variant='labelMd' tone='muted'>
          {hint}
        </AppText>
      ) : null}
    </Card>
  );
}
