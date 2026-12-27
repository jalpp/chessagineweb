import { LiveTree, mergeLivePgn, playMovesFromCursor, playToFen, sanPath, splitNodeComment } from "../liveTree";
import { applyUciMove } from "../moveUtils";
import { findNode, setComment } from "../variationTree";

const mainLine = ({ tree, liveNodeId }: LiveTree) => sanPath(tree, liveNodeId);
const cursorLine = ({ tree }: LiveTree) => sanPath(tree, tree.cursor);
const at = (live: LiveTree, cursor: string): LiveTree => ({ ...live, tree: { ...live.tree, cursor } });

describe("mergeLivePgn", () => {
  it("starts on the latest move", () => {
    const live = mergeLivePgn(null, "1. e4 e5 *");
    expect(cursorLine(live)).toEqual(["e4", "e5"]);
  });

  it("follows new moves when already on the latest one", () => {
    const live = mergeLivePgn(mergeLivePgn(null, "1. e4 *"), "1. e4 e5 *");
    expect(cursorLine(live)).toEqual(["e4", "e5"]);
  });

  it("keeps the cursor when the user is looking at an earlier move", () => {
    const live = mergeLivePgn(at(mergeLivePgn(null, "1. e4 *"), "root"), "1. e4 e5 *");
    expect(cursorLine(live)).toEqual([]);
    expect(mainLine(live)).toEqual(["e4", "e5"]);
  });

  it("demotes a local continuation when the broadcast plays something else", () => {
    const local = playMovesFromCursor(mergeLivePgn(null, "1. e4 *"), ["c7c5", "g1f3"]);
    const live = mergeLivePgn(local, "1. e4 e5 *");
    expect(mainLine(live)).toEqual(["e4", "e5"]);
    expect(cursorLine(live)).toEqual(["e4", "c5", "Nf3"]);
    expect(live.tree.root.next!.variations.map((v) => v.san)).toEqual(["c5"]);
  });

  it("promotes a local variation the broadcast later plays, keeping its analysis", () => {
    let live = mergeLivePgn(null, "1. e4 e5 *");
    live = playMovesFromCursor(at(live, live.tree.root.next!.id), ["c7c5", "g1f3"]);
    live = mergeLivePgn(live, "1. e4 c5 *");
    const e4 = live.tree.root.next!;
    expect(e4.next!.san).toBe("c5");
    expect(e4.next!.next!.san).toBe("Nf3");
    expect(e4.variations.map((v) => v.san)).toEqual(["e5"]);
  });

  it("keeps the user's comments", () => {
    const live = mergeLivePgn(null, "1. e4 { [%clk 1:00:00] } *");
    const annotated = { ...live, tree: setComment(live.tree, live.liveNodeId, "my note") };
    const merged = mergeLivePgn(annotated, "1. e4 { [%clk 1:00:00] } e5 *");
    expect(merged.tree.root.next!.comment).toBe("my note");
  });

  it("uses the FEN header as the starting position", () => {
    const fen = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1";
    const live = mergeLivePgn(null, `[FEN "${fen}"]\n\n1. e4 *`);
    expect(live.tree.root.fen).toBe(fen);
    expect(mainLine(live)).toEqual(["e4"]);
  });
});

describe("playing local moves", () => {
  const live = mergeLivePgn(null, "1. e4 *");
  const fen = findNode(live.tree.root, live.liveNodeId)!.fen;

  it("adds a board move without changing the live position", () => {
    const next = playToFen(live, applyUciMove(fen, "e7e5")!);
    expect(cursorLine(next)).toEqual(["e4", "e5"]);
    expect(mainLine(next)).toEqual(["e4"]);
  });

  it("ignores positions that are not one legal move away", () => {
    expect(playToFen(live, live.tree.root.fen)).toBe(live);
    expect(playMovesFromCursor(live, ["e2e4"])).toBe(live);
  });
});

it("splits the clock out of a node comment", () => {
  expect(splitNodeComment("Nice [clk:1:02:03]")).toEqual({ comment: "Nice", clock: "1:02:03" });
});
