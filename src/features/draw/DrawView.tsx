import { useMemo, useState } from "react";
import {
  Modal,
  PanResponder,
  Platform,
  Pressable,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import { builtInCategories } from "@/lib/categories";
import { useLanguage } from "@/providers/LanguageProvider";
import { radius, spacing } from "@/theme";
import { useIsDesktop } from "@/theme/breakpoints";
import { useTheme } from "@/theme/ThemeProvider";
import { AppText } from "@/ui/AppText";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Icon, type IconName } from "@/ui/Icon";
import { InlineError } from "@/ui/InlineError";
import { Screen } from "@/ui/Screen";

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

// The design draws on white paper in both themes, so the pen starts dark and the
// paper never follows the palette.
const PAPER = "#FFFFFF";
const PEN_COLORS = ["#1E1B1D", "#FFB2B9", "#7A0026", "#006A63", "#2563EB", "#D97706", "#DC2626", "#16A34A"];

const SCRIM = "rgba(6,7,10,0.72)";
// The export blurs the board behind the sheet. Only the browser can do it, and a
// phone without the blur still reads the scrim as "the round is waiting".
const BLUR = Platform.OS === "web" ? ({ backdropFilter: "blur(10px)" } as object) : null;


// The export tints a surface with the brand colour instead of filling it solid:
// a drawing player's row, a correct guess, the word chip. A hex plus an alpha is
// the only way to say that in one style on both platforms.
function withAlpha(hex: string, alpha: number) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);

  return `rgba(${r},${g},${b},${alpha})`;
}

function categoryLabel(id: string | null, language: "ar" | "en") {
  if (!id) return "";

  return builtInCategories(language).find((category) => category.id === id)?.label ?? id;
}

export function DrawView(props: DrawViewProps) {
  const { state, remaining, pickSecondsLeft, busy } = props;
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const [pen, setPen] = useState(PEN_COLORS[0]);

  const choosing = state.phase === "choosing";
  const ended = state.phase === "ended";
  const canDraw = state.is_drawer && state.phase === "drawing";

  const canvas = (
    <CanvasCard {...props} pen={pen} canDraw={canDraw} onPen={setPen} />
  );
  const players = isDesktop ? (
    <PlayersList state={state} currentUserId={props.currentUserId} />
  ) : (
    <PlayersGrid state={state} currentUserId={props.currentUserId} />
  );
  const guesses = <GuessesCard state={state} />;
  const bottom = ended ? (
    state.match_over ? (
      <MatchResult state={state} />
    ) : (
      <RoundResult state={state} />
    )
  ) : !state.is_drawer ? (
    <GuessBox {...props} />
  ) : null;

  return (
    <Screen
      scroll={isDesktop}
      edges={["top"]}
      contentStyle={{ maxWidth: 1360, width: "100%" }}
    >
      <View style={{ flex: 1, padding: isDesktop ? spacing.lg : spacing.md, gap: spacing.sm }}>
        <TopBar
          state={state}
          isDesktop={isDesktop}
          clock={clock(choosing ? pickSecondsLeft : remaining)}
          onLeave={props.onRequestLeave}
        />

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

        {isDesktop ? (
          <View style={{ flexDirection: "row", gap: spacing.md, flex: 1, alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>{canvas}</View>
            <View style={{ width: 370, gap: spacing.md }}>
              {players}
              {guesses}
              {bottom}
            </View>
          </View>
        ) : (
          <View style={{ gap: spacing.sm, flex: 1 }}>
            {canvas}
            {players}
            {guesses}
            {bottom}
          </View>
        )}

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
          style={[
            {
              flex: 1,
              backgroundColor: SCRIM,
              justifyContent: "center",
              padding: isDesktop ? spacing.lg : spacing.md,
            },
            BLUR,
          ]}
        >
          {state.is_drawer ? (
            <PickSheet {...props} isDesktop={isDesktop} />
          ) : (
            <WaitingSheet
              name={state.drawer.name ?? t("player")}
              isDesktop={isDesktop}
              pickSecondsLeft={pickSecondsLeft}
            />
          )}
        </View>
      </Modal>
    </Screen>
  );
}

// The bar across the top of the board: the clock, the word, the race, the way out.
function TopBar({
  state,
  isDesktop,
  clock: time,
  onLeave,
}: {
  state: DrawRoundState;
  isDesktop: boolean;
  clock: string;
  onLeave: () => void;
}) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();

  const dashes = "• ".repeat(state.letter_count ?? 0).trim();

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
      <IconButton icon='logout' onPress={onLeave} />
      {isDesktop ? (
        <AppText variant='titleMd' numberOfLines={1}>
          {t("drawGuess")}
        </AppText>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.xs,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: 6,
          borderRadius: radius.full,
          backgroundColor: colors.secondaryContainer,
          flexShrink: 1,
        }}
      >
        <Icon name='emoji-events' size={14} color={colors.onSecondaryContainer} />
        <AppText variant='labelMd' style={{ color: colors.onSecondaryContainer }}>
          {`${t("drawTarget")} ${state.win_target}`}
        </AppText>
        {isDesktop ? (
          <AppText variant='labelMd' style={{ color: colors.onSecondaryContainer, opacity: 0.75 }}>
            {`(${state.leader_points}/${state.win_target})`}
          </AppText>
        ) : null}
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: 6,
          borderRadius: radius.full,
          backgroundColor: withAlpha(colors.primaryContainer, 0.35),
          flexShrink: 1,
        }}
      >
        {isDesktop ? (
          <AppText variant='labelMd' style={{ color: colors.accentText, opacity: 0.85 }}>
            {t("drawWordIs")}
          </AppText>
        ) : null}
        <AppText variant='titleMd' style={{ color: colors.accentText }}>
          {state.is_drawer && state.word ? state.word : dashes}
        </AppText>
        <AppText variant='labelMd' style={{ color: colors.accentText, opacity: 0.85 }}>
          {isDesktop
            ? t("drawLetters", { count: state.letter_count ?? 0 })
            : `(${state.letter_count ?? 0})`}
        </AppText>
      </View>

      <View style={{ flex: 1 }} />

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.xs,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: 6,
          borderRadius: radius.full,
          backgroundColor: colors.warningContainer,
        }}
      >
        <AppText variant='titleMd' style={{ color: colors.onWarningContainer }}>
          {time}
        </AppText>
        <Icon name='schedule' size={14} color={colors.onWarningContainer} />
      </View>
    </View>
  );
}

function IconButton({
  icon,
  onPress,
  disabled,
}: {
  icon: IconName;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={{
        width: 36,
        height: 36,
        borderRadius: radius.full,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.containerLow,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon name={icon} size={18} tone='muted' />
    </Pressable>
  );
}

function Avatar({ name, size = 28, tone }: { name: string; size?: number; tone?: "primary" | "success" }) {
  const { colors } = useTheme();
  const background =
    tone === "primary"
      ? withAlpha(colors.primaryContainer, 0.55)
      : tone === "success"
        ? withAlpha(colors.secondaryContainer, 0.5)
        : colors.container;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: background,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AppText variant='labelMd' style={{ color: colors.onSurface, fontSize: size * 0.42 }}>
        {name.trim().charAt(0)}
      </AppText>
    </View>
  );
}

function CanvasCard({
  state,
  strokes,
  pen,
  canDraw,
  onPen,
  onBeginStroke,
  onExtendStroke,
  onEndStroke,
  onClear,
  onErase,
  onFinish,
  busy,
}: DrawViewProps & {
  pen: string;
  canDraw: boolean;
  onPen: (color: string) => void;
}) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const isDesktop = useIsDesktop();
  const [size, setSize] = useState({ width: 0, height: 0 });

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

          if (point) onBeginStroke(point[0], point[1], pen, 4);
        },
        onPanResponderMove: (event) => {
          const point = toGrid(event.nativeEvent.locationX, event.nativeEvent.locationY);

          if (point) onExtendStroke(point[0], point[1]);
        },
        onPanResponderRelease: () => onEndStroke(),
        onPanResponderTerminate: () => onEndStroke(),
      }),
    // toGrid reads size, which is state, so both are dependencies.
    [canDraw, size.width, size.height, onBeginStroke, onExtendStroke, onEndStroke, pen],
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
    <Card padded={false} style={{ overflow: "hidden" }}>
      <View
        onLayout={onLayout}
        {...pan.panHandlers}
        style={{
          height: isDesktop ? 440 : 232,
          backgroundColor: PAPER,
          margin: 8,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
          borderRadius: radius.md,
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

      {state.is_drawer ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            paddingHorizontal: spacing.sm,
            paddingBottom: spacing.sm,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            {PEN_COLORS.map((color) => (
              <Pressable
                key={color}
                accessibilityRole='button'
                onPress={() => onPen(color)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: color,
                  borderWidth: pen === color ? 2 : 1,
                  borderColor: pen === color ? colors.onSurface : colors.outlineVariant,
                }}
              />
            ))}
          </View>

          <View style={{ flex: 1 }} />

          <ToolButton compact={!isDesktop} icon='delete-sweep' label={t("drawClear")} onPress={onClear} />
          <ToolButton compact={!isDesktop} icon='auto-fix-high' label={t("drawEraser")} onPress={onErase} />

          {isDesktop ? (
            <Button label={t("drawFinish")} onPress={onFinish} loading={busy} />
          ) : (
            <Pressable
              accessibilityRole='button'
              onPress={onFinish}
              disabled={busy}
              style={{
                width: 34,
                height: 34,
                borderRadius: radius.full,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.primary,
                opacity: busy ? 0.5 : 1,
              }}
            >
              <Icon name='check' size={18} tone='onPrimary' />
            </Pressable>
          )}
        </View>
      ) : null}
    </Card>
  );
}

function ToolButton({
  icon,
  label,
  onPress,
  compact,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  compact?: boolean;
}) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole='button'
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.xs,
        paddingHorizontal: compact ? 8 : spacing.sm,
        paddingVertical: compact ? 7 : 6,
        borderRadius: radius.full,
        backgroundColor: colors.containerLow,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
      }}
    >
      <Icon name={icon} size={compact ? 17 : 15} tone='muted' />
      {compact ? null : (
        <AppText variant='labelMd' tone='muted'>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

function scoreTone(state: DrawRoundState, userId: string) {
  if (userId === state.drawer.user_id) return "primary" as const;
  if (state.guesses.some((guess) => guess.user_id === userId && guess.result === "correct")) {
    return "success" as const;
  }

  return undefined;
}

// The phone keeps the table as four tiles: the design's grid, not a list.
function PlayersGrid({ state, currentUserId }: { state: DrawRoundState; currentUserId?: string }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
      {state.standings.map((player) => {
        const tone = scoreTone(state, player.user_id);
        const mine = player.user_id === currentUserId;

        return (
          <View
            key={player.user_id}
            style={{
              flexBasis: "47%",
              flexGrow: 1,
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              paddingHorizontal: spacing.sm + 2,
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              backgroundColor:
                tone === "primary"
                  ? withAlpha(colors.primaryContainer, 0.35)
                  : tone === "success"
                    ? withAlpha(colors.secondaryContainer, 0.3)
                    : colors.containerLowest,
              borderWidth: 1,
              borderColor: tone ? "transparent" : colors.outlineVariant,
            }}
          >
            <Avatar name={player.name} tone={tone} />
            <AppText variant='labelMd' numberOfLines={1} style={{ flexShrink: 1 }}>
              {mine ? `${player.name} ${t("you")}` : player.name}
            </AppText>
            <View style={{ flex: 1 }} />
            <AppText variant='titleMd'>{player.points}</AppText>
          </View>
        );
      })}
    </View>
  );
}

function PlayersList({ state, currentUserId }: { state: DrawRoundState; currentUserId?: string }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Card padded={false} style={{ overflow: "hidden" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        }}
      >
        <AppText variant='labelMd' tone='muted'>
          {t("drawPoints")}
        </AppText>
        <View style={{ flex: 1 }} />
        <AppText variant='titleMd'>{`${t("drawPlayers")} (${state.standings.length})`}</AppText>
      </View>

      {state.standings.map((player) => {
        const tone = scoreTone(state, player.user_id);
        const mine = player.user_id === currentUserId;
        const drawing = player.user_id === state.drawer.user_id;
        const guessed = tone === "success";

        return (
          <View
            key={player.user_id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              marginHorizontal: spacing.sm,
              marginBottom: spacing.sm,
              paddingHorizontal: spacing.sm + 2,
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              backgroundColor:
                tone === "primary"
                  ? withAlpha(colors.primaryContainer, 0.35)
                  : tone === "success"
                    ? withAlpha(colors.secondaryContainer, 0.3)
                    : colors.containerLow,
            }}
          >
            <Avatar name={player.name} tone={tone} />
            <View>
              <AppText variant='bodyMd' numberOfLines={1}>
                {mine ? `${player.name} ${t("you")}` : player.name}
              </AppText>
              {drawing ? (
                <AppText variant='labelMd' style={{ color: colors.accentText }}>
                  {`✓ ${t("drawDrawingNow")}`}
                </AppText>
              ) : guessed ? (
                <AppText variant='labelMd' style={{ color: colors.secondary }}>
                  {`${t("drawGuessedIt")} (+${state.points.guesser_points})`}
                </AppText>
              ) : null}
            </View>
            <View style={{ flex: 1 }} />
            <AppText variant='titleMd'>{player.points}</AppText>
          </View>
        );
      })}
    </Card>
  );
}

function GuessesCard({ state }: { state: DrawRoundState }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  if (state.guesses.length === 0) return null;

  return (
    <Card padded={false} style={{ overflow: "hidden" }}>
      <View style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.sm }}>
        <AppText variant='titleMd'>{t("drawGuesses")}</AppText>
      </View>

      <View style={{ gap: 6, paddingHorizontal: spacing.sm, paddingBottom: spacing.sm }}>
        {state.guesses.slice(-4).map((guess, index) => {
          const correct = guess.result === "correct";

          return (
            <View
              key={`${guess.user_id}-${guess.at}-${index}`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.xs,
                paddingHorizontal: spacing.sm + 2,
                paddingVertical: 6,
                borderRadius: radius.full,
                backgroundColor: correct ? withAlpha(colors.secondaryContainer, 0.35) : colors.containerLow,
              }}
            >
              <AppText
                variant='labelMd'
                style={{ color: correct ? colors.onSecondaryContainer : colors.onSurfaceVariant }}
              >
                {guess.name}:
              </AppText>
              <AppText
                variant='labelMd'
                numberOfLines={1}
                style={{ flexShrink: 1, color: correct ? colors.onSecondaryContainer : colors.onSurface }}
              >
                {correct ? t("drawGuessedIt") : guess.text ?? ""}
              </AppText>
              {correct ? (
                <Icon name='check-circle' size={14} color={colors.onSecondaryContainer} />
              ) : null}
            </View>
          );
        })}
      </View>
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
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.xs,
          paddingVertical: spacing.sm,
          borderRadius: radius.full,
          backgroundColor: colors.secondaryContainer,
        }}
      >
        <Icon name='check-circle' size={16} color={colors.onSecondaryContainer} />
        <AppText variant='labelLg' style={{ color: colors.onSecondaryContainer }}>
          {t("drawYouGuessedIt")}
        </AppText>
      </View>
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
    <View style={{ gap: 6 }}>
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
            paddingVertical: spacing.sm + 2,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: feedback === "close" ? colors.warning : colors.outlineVariant,
            backgroundColor: colors.containerLow,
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
    </View>
  );
}

function Chip({
  icon,
  label,
  background,
  color,
}: {
  icon?: IconName;
  label: string;
  background: string;
  color: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: spacing.sm + 2,
        paddingVertical: 6,
        borderRadius: radius.full,
        backgroundColor: background,
      }}
    >
      {icon ? <Icon name={icon} size={14} color={color} /> : null}
      <AppText variant='labelMd' style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}

function PickSheet({ state, busy, pickSecondsLeft, onPick, onSwap, isDesktop }: DrawViewProps & { isDesktop: boolean }) {
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const candidates = state.candidates ?? [];

  const head = (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Chip
        icon='edit'
        label={t("drawYourTurnChip")}
        background={withAlpha(colors.primaryContainer, 0.4)}
        color={colors.accentText}
      />
      <View style={{ flex: 1 }} />
      <Chip
        icon='schedule'
        label={clock(pickSecondsLeft)}
        background={colors.warningContainer}
        color={colors.onWarningContainer}
      />
    </View>
  );

  const intro = (
    <View style={{ gap: 2 }}>
      <AppText variant='headlineMd' align='center'>
        {t("drawPickTitle")}
      </AppText>
      <AppText variant='bodyMd' tone='muted' align='center'>
        {t("drawPickHint")}
      </AppText>
    </View>
  );

  const footer = (
    <View style={{ gap: spacing.sm }}>
      <Button
        label={t("drawSwap")}
        variant='secondary'
        icon='refresh'
        disabled={!state.can_swap || busy}
        onPress={onSwap}
      />
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <Icon name='info-outline' size={14} tone='muted' />
        <AppText variant='labelMd' tone='muted' align='center'>
          {t("drawAutoPickNote")}
        </AppText>
      </View>
    </View>
  );

  if (!isDesktop) {
    return (
      <View
        style={{
          width: "100%",
          backgroundColor: colors.containerLowest,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
          padding: spacing.md,
          gap: spacing.md,
        }}
      >
        {head}
        {intro}
        <View style={{ gap: spacing.sm }}>
          {candidates.map((candidate, index) => (
            <Pressable
              key={candidate.normalized}
              onPress={() => onPick(index + 1)}
              disabled={busy}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                padding: spacing.sm + 2,
                borderRadius: radius.md,
                backgroundColor: colors.containerLow,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: withAlpha(colors.primaryContainer, 0.45),
                }}
              >
                <Icon name='arrow-back' size={18} color={colors.accentText} />
              </View>
              <View style={{ flex: 1, alignItems: "flex-end", gap: 2 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <AppText variant='labelMd' tone='muted'>
                    {t("drawLetters", { count: candidate.normalized.length })}
                  </AppText>
                  <Chip
                    label={categoryLabel(candidate.category, language)}
                    background={colors.secondaryContainer}
                    color={colors.onSecondaryContainer}
                  />
                </View>
                <AppText variant='headlineMd'>{candidate.word}</AppText>
              </View>
            </Pressable>
          ))}
        </View>
        {footer}
      </View>
    );
  }

  return (
    <View
      style={{
        width: 560,
        alignSelf: "center",
        backgroundColor: colors.containerLowest,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        padding: spacing.md,
        gap: spacing.md,
      }}
    >
      {head}
      {intro}
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        {candidates.map((candidate, index) => (
          <Pressable
            key={candidate.normalized}
            onPress={() => onPick(index + 1)}
            disabled={busy}
            style={{
              flex: 1,
              padding: spacing.sm + 2,
              borderRadius: radius.md,
              backgroundColor: colors.containerLow,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
              gap: spacing.sm,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Chip
                label={categoryLabel(candidate.category, language)}
                background={colors.secondaryContainer}
                color={colors.onSecondaryContainer}
              />
              <View style={{ flex: 1 }} />
              <AppText variant='labelMd' tone='muted'>
                {t("drawLetters", { count: candidate.normalized.length })}
              </AppText>
            </View>
            <AppText variant='headlineMd' align='center'>
              {candidate.word}
            </AppText>
            <View style={{ height: 1, backgroundColor: colors.outlineVariant }} />
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <Icon name='arrow-back' size={14} tone='accent' />
              <AppText variant='labelMd' style={{ color: colors.accentText }}>
                {t("drawChooseWord")}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
      {footer}
    </View>
  );
}

function WaitingSheet({ name, isDesktop, pickSecondsLeft }: { name: string; isDesktop: boolean; pickSecondsLeft: number }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <View
      style={{
        width: isDesktop ? 560 : "100%",
        alignSelf: "center",
        backgroundColor: colors.containerLowest,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.outlineVariant,
        padding: spacing.md,
        gap: spacing.md,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Chip
          icon='hourglass-bottom'
          label={t("drawReadyChip")}
          background={withAlpha(colors.secondaryContainer, 0.4)}
          color={colors.tertiary}
        />
        <View style={{ flex: 1 }} />
        <Chip
          icon='schedule'
          label={clock(pickSecondsLeft)}
          background={colors.warningContainer}
          color={colors.onWarningContainer}
        />
      </View>

      <View style={{ alignItems: "center", gap: spacing.sm }}>
        <View
          style={{
            width: 92,
            height: 92,
            borderRadius: 46,
            borderWidth: 2,
            borderColor: colors.accentText,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.containerLow,
          }}
        >
          <AppText variant='labelLg' numberOfLines={1}>
            {name}
          </AppText>
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 4,
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name='edit' size={14} tone='onPrimary' />
          </View>
        </View>

        <AppText variant='titleLg' align='center'>
          {t("drawWaitingTitle", { name })}
        </AppText>
        <AppText variant='bodyMd' tone='muted' align='center'>
          {t("drawWaitingSub")}
        </AppText>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: spacing.sm,
            alignSelf: "stretch",
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
            borderRadius: radius.full,
            borderWidth: 1,
            borderStyle: "dashed",
            borderColor: colors.outlineVariant,
            backgroundColor: colors.containerLow,
          }}
        >
          <AppText variant='labelMd' tone='muted'>
            {t("drawWaitingChoice")}
          </AppText>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {[0, 1, 2].map((dot) => (
              <View
                key={dot}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: colors.onSurfaceVariant,
                  opacity: 1 - dot * 0.28,
                }}
              />
            ))}
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Icon name='bolt' size={14} tone='muted' />
          <AppText variant='labelMd' tone='muted'>
            {t("drawSpeedHint")}
          </AppText>
        </View>
      </View>
    </View>
  );
}

// The round is over and the match goes on: the word, who got it, and the beat
// before the next drawing starts itself.
function RoundResult({ state }: { state: DrawRoundState }) {
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: spacing.xs, alignItems: "center" }}>
      <AppText variant='titleMd' align='center'>
        {state.word ? `${t("drawTheWordWas")} ${state.word}` : t("drawNoWord")}
      </AppText>
      {state.winner ? (
        <AppText variant='labelMd' style={{ color: colors.accentText }}>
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
  );
}

// The end of a match: who won, and the whole table with the target beside it.
// There is no separate results screen for a draw match; the round screen is where
// the drawing ends, so it is where the match ends too.
function MatchResult({ state }: { state: DrawRoundState }) {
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
