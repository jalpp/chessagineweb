import { useCallback, useEffect, useRef, useState } from "react";
import { BroadcastEntry, fetchTopBroadcasts } from "@/libs/lichess/broadcast";

interface BroadcastLists {
  active: BroadcastEntry[];
  upcoming: BroadcastEntry[];
  past: BroadcastEntry[];
  nextPage: number | null;
}

const EMPTY: BroadcastLists = { active: [], upcoming: [], past: [], nextPage: null };

export function useBroadcasts() {
  const [lists, setLists] = useState<BroadcastLists>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async (page: number) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const top = await fetchTopBroadcasts(page, controller.signal);
      if (controller.signal.aborted) return;
      const { currentPageResults, nextPage } = top.past;
      setLists((prev) =>
        page === 1
          ? { active: top.active, upcoming: top.upcoming, past: currentPageResults, nextPage }
          : { ...prev, past: [...prev.past, ...currentPageResults], nextPage },
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Failed to load broadcasts");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load(1);
    return () => abortRef.current?.abort();
  }, [load]);

  const refresh = useCallback(() => load(1), [load]);
  const loadMore = useCallback(() => {
    if (lists.nextPage) void load(lists.nextPage);
  }, [load, lists.nextPage]);

  return { ...lists, loading, error, refresh, loadMore };
}
