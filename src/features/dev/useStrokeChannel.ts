import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

// The throwaway half of the drawing game: proving that a finger on a phone
// produces the same strokes on another phone, and what that costs on the
// Realtime budget. Nothing here is wired into a room or a round, and the route
// it serves is not linked from anywhere.
//
// The shape of the real thing is what this measures:
//   * strokes are drawn locally first, so the finger never waits for the network
//   * the drawer is the only sender, and it sends at most `rate` messages a
//     second, batching whatever points arrived since the last flush
//   * a stroke is split every 60 points, and the last chunk is followed by an
//     `end` event, so a receiver that missed a middle chunk can still finish it
//   * coordinates are normalized to a 0..1000 grid, so a phone and a laptop draw
//     the same picture at different sizes

export type Stroke = { k: number; c: string; w: number; p: number[] };

type Payload = {
  type: "chunk" | "end" | "clear";
  k?: number;
  n?: number;
  c?: string;
  w?: number;
  p?: number[];
};

const CHUNK_POINTS = 60;
const MAX_POINTS = 4000;
const RATES = [5, 10, 20] as const;

export type SpikeStats = {
  sent: number;
  received: number;
  bytes: number;
  sentPerSecond: number;
  lastPayloadBytes: number;
};

export function useStrokeChannel(code: string, rate: number) {
  const [status, setStatus] = useState<"connecting" | "joined" | "error">("connecting");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [stats, setStats] = useState<SpikeStats>({
    sent: 0,
    received: 0,
    bytes: 0,
    sentPerSecond: 0,
    lastPayloadBytes: 0,
  });

  const channelRef = useRef<RealtimeChannel | null>(null);
  const pendingRef = useRef<number[]>([]);
  const strokeRef = useRef<{ k: number; c: string; w: number; n: number } | null>(null);
  const nextStrokeRef = useRef(1);
  const endedRef = useRef<Set<number>>(new Set());
  const pointCountRef = useRef(0);
  const countersRef = useRef({ sent: 0, received: 0, bytes: 0, lastPayloadBytes: 0 });

  const send = useCallback((payload: Payload) => {
    const channel = channelRef.current;

    if (!channel) return;

    void channel.send({ type: "broadcast", event: "stroke", payload });

    const bytes = JSON.stringify(payload).length;

    countersRef.current.sent += 1;
    countersRef.current.bytes += bytes;
    countersRef.current.lastPayloadBytes = bytes;
  }, []);

  // One channel per code. A fresh topic per mount, the same trick the app's own
  // openChannel uses: a channel that is still tearing down would throw.
  useEffect(() => {
    setStatus("connecting");
    setStrokes([]);
    endedRef.current = new Set();
    pointCountRef.current = 0;

    const channel = supabase
      .channel(`dev-canvas-${code}-${Math.random().toString(36).slice(2, 8)}`)
      .on("broadcast", { event: "stroke" }, ({ payload }) => {
        const data = payload as Payload;

        countersRef.current.received += 1;

        if (data.type === "clear") {
          setStrokes([]);
          endedRef.current = new Set();
          return;
        }

        if (data.type === "end" && typeof data.k === "number") {
          endedRef.current.add(data.k);
          return;
        }

        if (data.type !== "chunk" || typeof data.k !== "number" || !Array.isArray(data.p)) {
          return;
        }

        const k = data.k;
        const points = data.p;

        setStrokes((current) => {
          const index = current.findIndex((stroke) => stroke.k === k);

          if (index === -1) {
            return [
              ...current,
              { k, c: data.c ?? "#111", w: data.w ?? 4, p: [...points] },
            ];
          }

          const next = [...current];
          const stroke = next[index];

          next[index] = { ...stroke, p: [...stroke.p, ...points] };

          return next;
        });
      })
      .subscribe((next) => {
        if (next === "SUBSCRIBED") setStatus("joined");
        else if (next === "CHANNEL_ERROR" || next === "TIMED_OUT") setStatus("error");
      });

    channelRef.current = channel;

    return () => {
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [code]);

  // The flush. Everything drawn since the last tick goes out as one message, so
  // the message count is the rate and not the finger's speed.
  useEffect(() => {
    const timer = setInterval(() => {
      const stroke = strokeRef.current;
      const pending = pendingRef.current;

      if (!stroke || pending.length < 2) return;

      const take = Math.min(CHUNK_POINTS, Math.floor(pending.length / 2)) * 2;
      const chunk = pending.splice(0, take);

      send({
        type: "chunk",
        k: stroke.k,
        n: stroke.n,
        c: stroke.c,
        w: stroke.w,
        p: chunk,
      });

      stroke.n += 1;
    }, Math.max(50, Math.round(1000 / Math.max(rate, 1))));

    return () => clearInterval(timer);
  }, [rate, send]);

  useEffect(() => {
    let lastSent = 0;

    const timer = setInterval(() => {
      const { sent, received, bytes, lastPayloadBytes } = countersRef.current;

      setStats({
        sent,
        received,
        bytes,
        lastPayloadBytes,
        sentPerSecond: sent - lastSent,
      });

      lastSent = sent;
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const beginStroke = useCallback((x: number, y: number, color: string, width: number) => {
    if (pointCountRef.current > MAX_POINTS) return;

    const k = nextStrokeRef.current++;

    strokeRef.current = { k, c: color, w: width, n: 0 };
    pendingRef.current = [x, y];

    // Drawn here at once: the finger never waits for the round trip.
    setStrokes((current) => [...current, { k, c: color, w: width, p: [x, y] }]);
  }, []);

  const extendStroke = useCallback((x: number, y: number) => {
    const stroke = strokeRef.current;

    if (!stroke) return;

    pendingRef.current.push(x, y);
    pointCountRef.current += 1;

    const k = stroke.k;

    setStrokes((current) => {
      const index = current.findIndex((item) => item.k === k);

      if (index === -1) return current;

      const next = [...current];

      next[index] = { ...next[index], p: [...next[index].p, x, y] };

      return next;
    });
  }, []);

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
    setStrokes([]);
    endedRef.current = new Set();
    pointCountRef.current = 0;
    send({ type: "clear" });
  }, [send]);

  return useMemo(
    () => ({ status, strokes, stats, beginStroke, extendStroke, endStroke, clear, rates: RATES }),
    [status, strokes, stats, beginStroke, extendStroke, endStroke, clear],
  );
}
