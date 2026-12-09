import { useCallback, useEffect, useRef, useState } from "react";

import {
  castAnswerVote,
  closeRoundVotes,
  getDoubtfulAnswers,
  getRoundVoteStatus,
  subscribeToRoundVotes,
} from "@/services/busComplete";
import type { DoubtfulAnswer, RoundVoteStatus } from "@/types/bus";

// The vote on the words the dictionary does not know: the list, where it
// stands, and the two things a player can do about it.
export function useRoundVotes(roundId: string) {
  const [items, setItems] = useState<DoubtfulAnswer[]>([]);
  const [status, setStatus] = useState<RoundVoteStatus | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  // The answer and vote being sent, so its buttons can show they are working
  // and nobody taps twice.
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const loading = useRef(false);

  const load = useCallback(async () => {
    if (loading.current) return;

    loading.current = true;

    try {
      const [list, nextStatus] = await Promise.all([
        getDoubtfulAnswers(roundId),
        getRoundVoteStatus(roundId),
      ]);

      setItems(list);
      setStatus(nextStatus);
      setError("");
    } catch (err) {
      // A database without the vote tables answers with an error. That is not a
      // broken round: it is a round with nothing to vote on, so the results open.
      setItems([]);
      setStatus(null);
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "",
      );
    } finally {
      loading.current = false;
      setReady(true);
    }
  }, [roundId]);

  useEffect(() => {
    void load();

    return subscribeToRoundVotes(roundId, () => {
      void load();
    });
  }, [roundId, load]);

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

        setStatus(nextStatus);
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
    [roundId, load],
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
