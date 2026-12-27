import {
  MoveNode, VariationTree, addMove, cloneTree, findNode, makeTree, parseAnnotatedPGN, pathTo,
} from "@/lib/variationTree";
import { extractGameInfo } from "@/libs/game/helper";
import { buildMoveChain, findMoveBetween } from "@/lib/moveUtils";

export interface LiveTree {
  tree: VariationTree;
  /** Last move actually played in the broadcast. */
  liveNodeId: string;
}

/**
 * Merges a broadcast PGN into the user's local tree. The broadcast always
 * becomes the main line; local moves that differ are kept as variations. The
 * cursor follows the broadcast only when it was already on the latest move.
 */
export function mergeLivePgn(prev: LiveTree | null, pgn: string): LiveTree {
  const incoming = parseAnnotatedPGN(pgn, extractGameInfo(pgn).FEN);
  const sameStart = prev?.tree.root.fen === incoming.root.fen;
  const tree = prev && sameStart ? cloneTree(prev.tree) : makeTree(incoming.root.fen);
  const following = !prev || !sameStart || prev.tree.cursor === prev.liveNodeId;

  let node: MoveNode = tree.root;
  for (let live = incoming.root.next; live; live = live.next) {
    if (node.next?.san !== live.san) {
      const existing = node.variations.find((v) => v.san === live!.san);
      const demoted = node.next;
      node.variations = node.variations.filter((v) => v !== existing);
      if (demoted) node.variations.push(demoted);
      node.next = existing ?? { ...live, next: null, variations: [], parent: node };
    }
    node = node.next!;
    node.comment ||= live.comment;
    node.nag ||= live.nag;
  }

  if (following) tree.cursor = node.id;
  return { tree, liveNodeId: node.id };
}

export function playMovesFromCursor(live: LiveTree, uciMoves: string[]): LiveTree {
  const start = findNode(live.tree.root, live.tree.cursor);
  if (!start) return live;

  let tree = live.tree;
  for (const step of buildMoveChain(start.fen, uciMoves)) {
    const { newTree, newCursorId } = addMove(tree, tree.cursor, step.san, step.uci, step.fen);
    tree = { ...newTree, cursor: newCursorId };
  }
  return tree === live.tree ? live : { ...live, tree };
}

export function playToFen(live: LiveTree, nextFen: string): LiveTree {
  const current = findNode(live.tree.root, live.tree.cursor);
  const move = current && findMoveBetween(current.fen, nextFen);
  return move ? playMovesFromCursor(live, [move.uci]) : live;
}

export function sanPath(tree: VariationTree, nodeId: string): string[] {
  return pathTo(tree.root, nodeId).slice(1).map((node) => node.san);
}

export function splitNodeComment(raw: string): { comment: string; clock: string } {
  return {
    comment: raw.replace(/\[clk:[^\]]*\]/g, "").trim(),
    clock: raw.match(/\[clk:([\d:]+(?:\.\d+)?)\]/)?.[1] ?? "",
  };
}
