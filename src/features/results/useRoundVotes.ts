import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import {
  castAnswerVote,
  closeRoundVotes,
  getDoubtfulAnswers,
  getRoundVoteStatus,
  settleRoundVotes,
  subscribeToRoundVotes,
} from "@/services/busComplete";
import type { DoubtfulAnswer, RoundVoteStatus } from "@/types/bus";

// The vote on the words the dictionary does not know: the list, where it
// stands, and the two things a player can do about it.
//
// The screen moves on when the round's vote closes, not when this player's own
// last vote lands. A player whose doubtful words are all his own has nothing to
// vote on, so nothing he does on this screen would ever move him: his screen has
// to hear the vote close from the round itself, or read it back.
export function useRoundVotes(roundId: string) {
  const [items, setItems] = useState<DoubtfulAnswer[]>([]);
  const [status, setStatus] = useState<RoundVoteStatus | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  // The answer and vote being sent, so its buttons can show they are working
  // and nobody taps twice.
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const loading = useRef(false);
  const again = useRef(false);
  const loadRef = useRef<() => void>(() => {});
  const statusRef = useRef<RoundVoteStatus | null>(null);
  const settledAt = useRef(0);

  const remember = useCallback((next: RoundVoteStatus | null) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const load = useCallback(async () => {
    // A change that arrives while a read is running is not dropped: the read
    // runs once more when it finishes. The event that closes the vote is the one
    // a screen can least afford to miss.
    if (loading.current) {
      again.current = true;

      return;
    }

    loading.current = true;

    try {
      const [list, nextStatus] = await Promise.all([
        getDoubtfulAnswers(roundId),
        getRoundVoteStatus(roundId),
      ]);

      setItems(list);
      remember(nextStatus);
      setError("");
    } catch (err) {
      // A database without the vote tables answers with an error. That is not a
      // broken round: it is a round with nothing to vote on, so the results open.
      setItems([]);
      remember(null);
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "",
      );
    } finally {
      loading.current = false;
      setReady(true);

      if (again.current) {
        again.current = false;
        loadRef.current();
      }
    }
  }, [roundId, remember]);

  useEffect(() => {
    loadRef.current = () => {
      void load();
    };
  }, [load]);

  // A vote where nobody is left to vote - everyone has voted on every word that
  // is not his own, or the players who had not left the screen - is closed by
  // the server's own rule. Asking it to settle costs one call and is ignored
  // while somebody still owes a vote, so a screen that missed the end of the
  // vote still ends up on the results instead of waiting on a closed vote.
  const settle = useCallback(async () => {
    const current = statusRef.current;

    if (!current || current.closed || current.pendingPlayers > 0) return;
    if (Date.now() - settledAt.current < 5000) return;

    settledAt.current = Date.now();

    try {
      await settleRoundVotes(roundId);
      await load();
    } catch {
      // Nothing to do: the next read tries again.
    }
  }, [roundId, load]);

  const refresh = useCallback(async () => {
    await load();
    await settle();
  }, [load, settle]);

  useEffect(() => {
    void load();

    return subscribeToRoundVotes(roundId, () => {
      void refresh();
    });
  }, [roundId, load, refresh]);

  // The channel is the fast path, not the only one. A phone that locked, a
  // network that dropped, or a subscription the database refused would leave
  // this screen on a vote that is already over, so while the vote is open it is
  // read back every few seconds, backing off as the wait gets longer.
  const closed = status?.closed ?? false;

  useEffect(() => {
    if (!ready || closed) return;

    let cancelled = false;
    let delay = 3000;
    let timer: ReturnType<typeof setTimeout>;

    const tick = async () => {
      await refresh();

      if (cancelled) return;

      delay = Math.min(delay + 2000, 12000);
      timer = setTimeout(() => void tick(), delay);
    };

    timer = setTimeout(() => void tick(), delay);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [ready, closed, refresh]);

  // A phone that was in the background when the vote closed has missed every
  // event there was, so the vote is read again the moment the app comes back.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });

    return () => subscription.remove();
  }, [refresh]);

  const vote = useCallback(
    async (item: DoubtfulAnswer, value: boolean) => {
      const key = `${item.answerId}:${item.category}`;

      setBusyKey(key);
      setError("");

      try {
        const nextStatus = await castAnswerVote(
          roundId,
          item.answerId,
          item.category,
          value,
        );

        remember(nextStatus);
        await load();
      } catch (err) {
        setError(
          err && typeof err === "object" && "message" in err
            ? String((err as { message?: unknown }).message ?? "")
            : "",
        );
      } finally {
        setBusyKey(null);
      }
    },
    [roundId, load, remember],
  );

  const close = useCallback(async () => {
    setBusyKey("close");
    setError("");

    try {
      await closeRoundVotes(roundId);
      await load();
    } catch (err) {
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "",
      );
    } finally {
      setBusyKey(null);
    }
  }, [roundId, load]);

  return { items, status, ready, error, busyKey, vote, close, reload: load };
}
