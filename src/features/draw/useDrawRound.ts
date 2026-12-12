import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

import { openChannel } from "@/lib/realtime";
import {
  chooseDrawWord,
  endDrawRound,
  getDrawRoundState,
  submitDrawGuess,
  swapDrawWords,
  type DrawRoundState,
} from "@/services/drawGuess";

// The round's state and the four things a player can do in it: pick a word, swap
// the pair, guess, and end his own drawing.
//
// The state is polled rather than trusted to the socket. Two things depend on
// somebody reading it: the server's auto-pick when the drawer's twelve seconds
// run out, and every screen noticing that the round ended. A phone that locks or
// changes network misses the socket events, and this app has the same problem
// everywhere else, which is why the bus round and the lobby poll too.

const POLL_OPEN_MS = 2000;
const POLL_ENDED_MS = 5000;

// What the server said about the last guess. The screen shows a hint for a few of
// them and ignores the rest.
export type GuessFeedback =
  | ""
  | "close"
  | "wrong"
  | "correct"
  | "slow"
  | "limit"
  | "invalid"
  | "waiting"
  | "closed"
  | "already";

export function useDrawRound(roundId: string) {
  const [state, setState] = useState<DrawRoundState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(0);
  const [feedback, setFeedback] = useState<GuessFeedback>("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const stateRef = useRef<DrawRoundState | null>(null);

  stateRef.current = state;

  const load = useCallback(async () => {
    try {
      const next = await getDrawRoundState(roundId);

      setState(next);
      setError("");
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "تعذر تحميل الجولة",
      );
    } finally {
      setLoading(false);
    }
  }, [roundId]);

  useEffect(() => {
    void load();
  }, [load]);

  // The poll, and the clock the countdown reads.
  useEffect(() => {
    const open = !stateRef.current || stateRef.current.phase !== "ended";

    const timer = setInterval(
      () => {
        void load();
      },
      open ? POLL_OPEN_MS : POLL_ENDED_MS,
    );

    return () => clearInterval(timer);
  }, [load, state?.phase]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);

    return () => clearInterval(timer);
  }, []);

  // A phone that comes back from the lock reads the round at once instead of
  // waiting for the next poll.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") void load();
    });

    return () => subscription.remove();
  }, [load]);

  // The round ending is the one change worth hearing immediately.
  useEffect(
    () =>
      openChannel(`draw-round-${roundId}`, (channel) =>
        channel.on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "game_rounds", filter: `id=eq.${roundId}` },
          () => {
            void load();
          },
        ),
      ),
    [roundId, load],
  );

  useEffect(() => {
    const endsAt = state?.ends_at ? new Date(state.ends_at).getTime() : 0;

    setRemaining(endsAt ? Math.max(0, Math.round((endsAt - now) / 1000)) : 0);
  }, [state?.ends_at, now]);

  const pickSecondsLeft = useMemo(() => {
    const deadline = state?.pick_deadline ? new Date(state.pick_deadline).getTime() : 0;

    return deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0;
  }, [state?.pick_deadline, now]);

  const pick = useCallback(
    async (index: number) => {
      if (busy) return;

      setBusy(true);

      try {
        await chooseDrawWord(roundId, index);
        await load();
      } catch (err) {
        setError(
          err && typeof err === "object" && "message" in err
            ? String((err as { message?: unknown }).message ?? "")
            : "تعذر اختيار الكلمة",
        );
      } finally {
        setBusy(false);
      }
    },
    [busy, load, roundId],
  );

  const swap = useCallback(async () => {
    if (busy) return;

    setBusy(true);

    try {
      await swapDrawWords(roundId);
      await load();
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "تعذر تبديل الكلمات",
      );
    } finally {
      setBusy(false);
    }
  }, [busy, load, roundId]);

  const guess = useCallback(
    async (text: string) => {
      const value = text.trim();

      if (!value) return;

      try {
        const result = await submitDrawGuess(roundId, value);

        setFeedback(result.result === "correct" ? "correct" : result.result);

        // A correct guess ends the round on the server; the state comes back with
        // the winner and the points.
        await load();
      } catch (err) {
        setError(
          err && typeof err === "object" && "message" in err
            ? String((err as { message?: unknown }).message ?? "")
            : "تعذر إرسال التخمين",
        );
      }
    },
    [load, roundId],
  );

  const finish = useCallback(async (reason: "drawer_ended" | "host_ended" = "drawer_ended") => {
    if (busy) return;

    setBusy(true);

    try {
      await endDrawRound(roundId, reason);
      await load();
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "تعذر إنهاء الجولة",
      );
    } finally {
      setBusy(false);
    }
  }, [busy, load, roundId]);

  return {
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
  };
}
