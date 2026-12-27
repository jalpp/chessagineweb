import { useEffect, useState } from "react";
import {
  BroadcastGame,
  fetchRoundGames,
  streamRoundGames,
  upsertGames,
} from "@/libs/lichess/broadcast";

export type BroadcastStatus = "connecting" | "live" | "reconnecting" | "finished";

const RECONNECT_MIN_MS = 5_000;
const RECONNECT_MAX_MS = 60_000;

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}

export function useBroadcastRound(roundId: string, finished: boolean) {
  const [games, setGames] = useState<BroadcastGame[]>([]);
  const [status, setStatus] = useState<BroadcastStatus>("connecting");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const receive = (updates: BroadcastGame[], next: BroadcastStatus) => {
      if (signal.aborted) return;
      setGames((prev) => upsertGames(prev, updates));
      setStatus(next);
      setError(null);
    };

    const run = async () => {
      let delay = RECONNECT_MIN_MS;
      while (!signal.aborted) {
        const connectedAt = Date.now();
        try {
          if (finished) {
            receive(await fetchRoundGames(roundId, signal), "finished");
            return;
          }
          for await (const updates of streamRoundGames(roundId, signal)) {
            receive(updates, "live");
          }
        } catch (err) {
          if (signal.aborted) return;
          setError(err instanceof Error ? err.message : "Broadcast connection lost");
        }
        if (signal.aborted) return;
        setStatus("reconnecting");
        if (Date.now() - connectedAt > RECONNECT_MAX_MS) delay = RECONNECT_MIN_MS;
        await wait(delay, signal);
        delay = Math.min(delay * 2, RECONNECT_MAX_MS);
      }
    };

    setGames([]);
    setStatus("connecting");
    setError(null);
    void run();
    return () => controller.abort();
  }, [roundId, finished]);

  return { games, status, error };
}
