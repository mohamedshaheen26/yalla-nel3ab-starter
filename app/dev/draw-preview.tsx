import { useLocalSearchParams } from "expo-router";

import { drawFixture } from "@/features/draw/previewFixtures";
import { DrawView } from "@/features/draw/DrawView";
import type { Stroke } from "@/features/draw/useDrawCanvas";
import { ThemeProvider } from "@/theme/ThemeProvider";

// A dev-only route that renders one state of the draw round from a fixture, so
// the screens can be looked at (and screenshotted) without a room, a socket or
// two phones. Never linked from the app.
function circle(cx: number, cy: number, r: number, from = 0, to = 1) {
  const points: number[] = [];
  for (let i = 0; i <= 40; i += 1) {
    const a = (from + ((to - from) * i) / 40) * Math.PI * 2;
    points.push((cx + Math.cos(a) * r) * 1000, (cy + Math.sin(a) * r) * 1000);
  }
  return points;
}

const INK = "#1E1B1D";

const STROKES: Stroke[] = [
  { k: 1, c: INK, w: 3, p: circle(0.38, 0.66, 0.13) },
  { k: 2, c: INK, w: 3, p: circle(0.64, 0.66, 0.13) },
  { k: 3, c: INK, w: 3, p: [380, 660, 440, 400, 580, 400, 640, 660] },
  { k: 4, c: INK, w: 3, p: [440, 400, 510, 660] },
  { k: 5, c: INK, w: 3, p: [580, 400, 600, 340, 550, 330, 520, 400] },
];

export default function DrawPreviewScreen() {
  const params = useLocalSearchParams<{ state?: string; theme?: string }>();
  const state = drawFixture(typeof params.state === "string" ? params.state : "guesser");
  const scheme = params.theme === "light" ? "light" : "dark";

  return (
    <ThemeProvider initialScheme={scheme}>
      <DrawView
        state={state}
        strokes={state.is_drawer || state.phase === "drawing" ? STROKES : []}
        remaining={54}
        pickSecondsLeft={9}
        feedback=''
        busy={false}
        tooManyPoints={false}
        canvasStatus='joined'
        currentUserId={state.is_drawer ? "u-karim" : "u-nada"}
        isHost={false}
        onPick={() => {}}
        onSwap={() => {}}
        onGuess={() => {}}
        onFinish={() => {}}
        onClear={() => {}}
        onErase={() => {}}
        onBeginStroke={() => {}}
        onExtendStroke={() => {}}
        onEndStroke={() => {}}
        onBackToRoom={() => {}}
        onRequestLeave={() => {}}
      />
    </ThemeProvider>
  );
}
