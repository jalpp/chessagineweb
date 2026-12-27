import { useCallback, useEffect, useMemo, useState } from "react";
import { BroadcastGame } from "@/libs/lichess/broadcast";
import { VariationTree, findNode, pathTo, setComment } from "@/lib/variationTree";
import { LiveTree, mergeLivePgn, playMovesFromCursor, playToFen } from "@/lib/liveTree";

/** Local, editable copy of each broadcast game, kept in sync with the live PGN. */
export function useLiveGameTree(game: BroadcastGame | null) {
  const [trees, setTrees] = useState<Record<string, LiveTree>>({});
  const gameId = game?.supported ? game.id : "";
  const pgn = game?.supported ? game.pgn : "";

  useEffect(() => {
    if (!gameId) return;
    setTrees((prev) => ({ ...prev, [gameId]: mergeLivePgn(prev[gameId] ?? null, pgn) }));
  }, [gameId, pgn]);

  const update = useCallback(
    (change: (live: LiveTree) => LiveTree) =>
      setTrees((prev) => {
        const live = prev[gameId];
        return live ? { ...prev, [gameId]: change(live) } : prev;
      }),
    [gameId],
  );

  const navigate = useCallback(
    (nodeId: string) =>
      update((live) => ({ ...live, tree: { ...live.tree, cursor: nodeId } })),
    [update],
  );

  const goToLive = useCallback(
    () => update((live) => ({ ...live, tree: { ...live.tree, cursor: live.liveNodeId } })),
    [update],
  );

  // Re-merging keeps the broadcast moves as the main line if the edit
  // deleted or demoted any of them.
  const setTree = useCallback(
    (tree: VariationTree) => update((live) => mergeLivePgn({ ...live, tree }, pgn)),
    [update, pgn],
  );

  const playFen = useCallback((fen: string) => update((live) => playToFen(live, fen)), [update]);

  const playMoves = useCallback(
    (uciMoves: string[]) => update((live) => playMovesFromCursor(live, uciMoves)),
    [update],
  );

  const annotate = useCallback(
    (text: string) =>
      update((live) => {
        const { tree } = live;
        const existing = findNode(tree.root, tree.cursor)?.comment.trim();
        return {
          ...live,
          tree: setComment(tree, tree.cursor, existing ? `${existing}\n\n${text}` : text),
        };
      }),
    [update],
  );

  const live = trees[gameId];
  return useMemo(() => {
    if (!live) return null;
    const { tree, liveNodeId } = live;
    const livePath = pathTo(tree.root, liveNodeId);
    return {
      tree,
      node: findNode(tree.root, tree.cursor) ?? tree.root,
      livePath,
      isAtLive: tree.cursor === liveNodeId,
      isOnLiveLine: livePath.some((n) => n.id === tree.cursor),
      navigate, goToLive, setTree, playFen, playMoves, annotate,
    };
  }, [live, navigate, goToLive, setTree, playFen, playMoves, annotate]);
}

export type LiveGame = NonNullable<ReturnType<typeof useLiveGameTree>>;
