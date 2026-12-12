import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { openChannel } from "@/lib/realtime";
import { pushCanvas, readCanvas } from "@/services/drawGuess";

// The drawing surface's other half: the strokes.
//
// Live strokes go over Realtime broadcast, never through the database: a stroke
// is worth nothing five seconds after it is drawn, and a table row per stroke
// costs the same message budget as a broadcast plus a write. The database only
// holds the snapshot the drawer pushes every few seconds, which is what a player
// who reconnects rebuilds from.
//
// The budget this is written to, measured on this project: 10 messages a second
// from the drawer, about 213 bytes each, is roughly 43 events a second in a room
// of six against the Free plan's 100. Two drawing rooms fit, three do not.

export type Stroke = { k: number; c: string; w: number; p: number[] };

type Payload = {
  type: "chunk" | "end" | "clear" | "remove";
  k?: number;
  n?: number;
  c?: string;
  w?: number;
  through?: number;
  p?: number[];
};

const CHUNK_POINTS = 60;
const SEND_INTERVAL_MS = 100;
const SNAPSHOT_INTERVAL_MS = 3000;
const SNAPSHOT_POLL_MS = 5000;
const MAX_POINTS = 4000;

function pointsOf(stroke: Stroke) {
  return Math.floor(stroke.p.length / 2);
}

function totalPoints(strokes: Stroke[]) {
  return strokes.reduce((sum, stroke) => sum + pointsOf(stroke), 0);
}

// Two copies of the same drawing: the snapshot from the database and what arrived
// live. The longer copy of a stroke wins, so a poll can never erase a stroke the
// broadcast already finished, and a stroke the drawer finished while the poll was
// in flight is not lost either.
function mergeStrokes(fromServer: Stroke[], fromLive: Stroke[]): Stroke[] {
  const byKey = new Map<number, Stroke>();

  fromServer.forEach((stroke) => byKey.set(stroke.k, stroke));

  fromLive.forEach((stroke) => {
    const existing = byKey.get(stroke.k);

    if (!existing || stroke.p.length >= existing.p.length) byKey.set(stroke.k, stroke);
  });

  return [...byKey.values()].sort((a, b) => a.k - b.k);
}

function asStrokes(value: unknown): Stroke[] {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is Stroke => {
    const stroke = item as Stroke;

    return (
      typeof stroke?.k === "number" &&
      Array.isArray(stroke?.p) &&
      typeof stroke?.c === "string" &&
      typeof stroke?.w === "number"
    );
  });
}

export function useDrawCanvas({
  roundId,
  isDrawer,
  canDraw,
}: {
  roundId: string;
  isDrawer: boolean;
  canDraw: boolean;
}) {
  const [status, setStatus] = useState<"connecting" | "joined" | "error">("connecting");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [tooManyPoints, setTooManyPoints] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const serverRef = useRef<Stroke[]>([]);
  const liveRef = useRef<Stroke[]>([]);
  const pendingRef = useRef<number[]>([]);
  const strokeRef = useRef<{ k: number; c: string; w: number; n: number } | null>(null);
  const nextStrokeRef = useRef(1);
  const endedRef = useRef<Set<number>>(new Set());
  const removedRef = useRef<Set<number>>(new Set());
  const clearedThroughRef = useRef(-1);
  const pointCountRef = useRef(0);
  const canDrawRef = useRef(canDraw);

  canDrawRef.current = canDraw;

  const publish = useCallback(() => {
    setStrokes(mergeStrokes(serverRef.current, liveRef.current));
  }, []);

  const send = useCallback((payload: Payload) => {
    const channel = channelRef.current;

    if (!channel) return;

    void channel.send({ type: "broadcast", event: "stroke", payload });
  }, []);

  // Every player subscribes to the same round topic for broadcasts.
  useEffect(() => {
    serverRef.current = [];
    liveRef.current = [];
    endedRef.current = new Set();
    removedRef.current = new Set();
    clearedThroughRef.current = -1;
    pointCountRef.current = 0;
    setStatus("connecting");
    nextStrokeRef.current = Date.now();
    setStrokes([]);

    const close = openChannel(`draw-${roundId}`, (channel) => {
      channelRef.current = channel;

      return channel
        .on("broadcast", { event: "stroke" }, ({ payload }) => {
          const data = payload as Payload;

          if (data.type === "clear") {
            liveRef.current = [];
            serverRef.current = [];
            clearedThroughRef.current = Math.max(clearedThroughRef.current, data.through ?? Date.now());
            pointCountRef.current = 0;
            publish();
            return;
          }

          if (data.type === "remove" && typeof data.k === "number") {
            removedRef.current.add(data.k);
            liveRef.current = liveRef.current.filter((stroke) => stroke.k !== data.k);
            serverRef.current = serverRef.current.filter((stroke) => stroke.k !== data.k);
            publish();
            return;
          }

          if (data.type === "end" && typeof data.k === "number") {
            endedRef.current.add(data.k);
            return;
          }

          if (data.type !== "chunk" || typeof data.k !== "number" || !Array.isArray(data.p)) return;

          // A late chunk for a stroke that already ended, or a duplicate, is
          // dropped: the snapshot poll repairs anything genuinely missing.
          if (endedRef.current.has(data.k) || removedRef.current.has(data.k) || data.k <= clearedThroughRef.current) return;

          const index = liveRef.current.findIndex((stroke) => stroke.k === data.k);

          if (index === -1) {
            liveRef.current = [
              ...liveRef.current,
              { k: data.k, c: data.c ?? "#111", w: data.w ?? 4, p: [...data.p] },
            ];
          } else {
            const next = [...liveRef.current];

            next[index] = { ...next[index], p: [...next[index].p, ...data.p] };
            liveRef.current = next;
          }

          publish();
        });
    }, {
      sharedTopic: true,
      onStatus(next) {
        if (next === "SUBSCRIBED") setStatus("joined");
        else if (next === "CHANNEL_ERROR" || next === "TIMED_OUT") setStatus("error");
      },
    });

    return () => {
      channelRef.current = null;
      close();
    };
  }, [roundId, publish]);

  // The snapshot: read on mount, then on a slow poll, which is what repairs a
  // stroke missed while the socket was down.
  useEffect(() => {
    let cancelled = false;

    const load = () => {
      void readCanvas(roundId)
        .then((ops) => {
          if (cancelled) return;

          serverRef.current = asStrokes(ops).filter(({ k }) => k > clearedThroughRef.current && !removedRef.current.has(k));
          pointCountRef.current = totalPoints(mergeStrokes(serverRef.current, liveRef.current));
          publish();
        })
        .catch(() => {
          // A snapshot that cannot be read is not an error the player needs: the
          // live strokes still arrive.
        });
    };

    load();

    const timer = setInterval(load, SNAPSHOT_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [roundId, publish]);

  // The drawer's flush: everything drawn since the last tick, one message.
  useEffect(() => {
    if (!isDrawer) return;

    const timer = setInterval(() => {
      const stroke = strokeRef.current;
      const pending = pendingRef.current;

      if (!stroke || pending.length < 2) return;

      const take = Math.min(CHUNK_POINTS, Math.floor(pending.length / 2)) * 2;
      const chunk = pending.splice(0, take);

      send({ type: "chunk", k: stroke.k, n: stroke.n, c: stroke.c, w: stroke.w, p: chunk });
      stroke.n += 1;
    }, SEND_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isDrawer, send]);

  // The snapshot the drawer keeps in the database, every three seconds. Replacing
  // rather than appending, so it cannot drift from what is on his screen.
  useEffect(() => {
    if (!isDrawer) return;

    const push = () => {
      const ops = mergeStrokes(serverRef.current, liveRef.current);

      if (ops.length === 0) return;

      void pushCanvas(roundId, ops)
        .then((result) => setTooManyPoints(result.reason === "too_many_points"))
        .catch(() => {});
    };

    const timer = setInterval(push, SNAPSHOT_INTERVAL_MS);

    return () => {
      clearInterval(timer);
      push();
    };
  }, [isDrawer, roundId]);

  const beginStroke = useCallback(
    (x: number, y: number, color: string, width: number) => {
      if (!canDrawRef.current) return;
      if (pointCountRef.current > MAX_POINTS) {
        setTooManyPoints(true);
        return;
      }

      const k = nextStrokeRef.current++;

      strokeRef.current = { k, c: color, w: width, n: 0 };
      pendingRef.current = [x, y];
      liveRef.current = [...liveRef.current, { k, c: color, w: width, p: [x, y] }];
      publish();
    },
    [publish],
  );

  const extendStroke = useCallback(
    (x: number, y: number) => {
      const stroke = strokeRef.current;

      if (!stroke || !canDrawRef.current) return;

      pendingRef.current.push(x, y);
      pointCountRef.current += 1;

      const index = liveRef.current.findIndex((item) => item.k === stroke.k);

      if (index === -1) return;

      const next = [...liveRef.current];

      next[index] = { ...next[index], p: [...next[index].p, x, y] };
      liveRef.current = next;
      publish();
    },
    [publish],
  );

  const endStroke = useCallback(() => {
    const stroke = strokeRef.current;

    if (!stroke) return;

    const pending = pendingRef.current;

    if (pending.length >= 2) {
      send({ type: "chunk", k: stroke.k, n: stroke.n, c: stroke.c, w: stroke.w, p: pending });
      pendingRef.current = [];
    }

    send({ type: "end", k: stroke.k });
    strokeRef.current = null;
  }, [send]);

  const clear = useCallback(() => {
    if (!canDrawRef.current) return;

    liveRef.current = [];
    serverRef.current = [];
    pointCountRef.current = 0;
    setTooManyPoints(false);
    publish();
    clearedThroughRef.current = nextStrokeRef.current - 1;
    send({ type: "clear", through: clearedThroughRef.current });
    void pushCanvas(roundId, []).catch(() => {});
  }, [publish, roundId, send]);

  // The eraser takes the last stroke back. Cheap on purpose: the drawing is a
  // list of strokes, so removing one is a local edit plus the same broadcast the
  // clear uses.
  const eraseLast = useCallback(() => {
    if (!canDrawRef.current) return;

    const strokes = mergeStrokes(serverRef.current, liveRef.current);
    const removed = strokes[strokes.length - 1];

    if (!removed) return;

    removedRef.current.add(removed.k);
    liveRef.current = liveRef.current.filter((stroke) => stroke.k !== removed.k);
    serverRef.current = serverRef.current.filter((stroke) => stroke.k !== removed.k);
    const remaining = mergeStrokes(serverRef.current, liveRef.current);
    pointCountRef.current = totalPoints(remaining);
    publish();
    send({ type: "remove", k: removed.k });
    void pushCanvas(roundId, remaining).catch(() => {});
  }, [publish, roundId, send]);

  return useMemo(
    () => ({ status, strokes, tooManyPoints, beginStroke, extendStroke, endStroke, clear, eraseLast }),
    [status, strokes, tooManyPoints, beginStroke, extendStroke, endStroke, clear, eraseLast],
  );
}
