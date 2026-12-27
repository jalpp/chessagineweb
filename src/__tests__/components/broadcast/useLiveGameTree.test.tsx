import { act, renderHook } from "@testing-library/react";
import { useLiveGameTree } from "@/hooks/useLiveGameTree";
import { deleteVariation } from "@/lib/variationTree";
import { BroadcastGame } from "@/libs/lichess/broadcast";
import { makeGame } from "./fixtures";

const setup = (game: BroadcastGame) =>
  renderHook(({ game }) => useLiveGameTree(game), { initialProps: { game } });

it("tracks whether the user is live, behind, or in local analysis", () => {
  const { result } = setup(makeGame("a", "1. e4 e5"));
  expect(result.current).toMatchObject({ isAtLive: true, isOnLiveLine: true });

  act(() => result.current!.navigate("root"));
  expect(result.current).toMatchObject({ isAtLive: false, isOnLiveLine: true });

  act(() => result.current!.playMoves(["d2d4"]));
  expect(result.current).toMatchObject({ isAtLive: false, isOnLiveLine: false });

  act(() => result.current!.goToLive());
  expect(result.current!.node.san).toBe("e5");
});

it("keeps local moves per game when switching boards", () => {
  const a = makeGame("a", "1. e4");
  const { result, rerender } = setup(a);
  act(() => result.current!.playMoves(["c7c5"]));
  rerender({ game: makeGame("b", "1. d4") });
  expect(result.current!.node.san).toBe("d4");
  rerender({ game: a });
  expect(result.current!.node.san).toBe("c5");
});

it("restores broadcast moves the user deletes", () => {
  const { result } = setup(makeGame("a", "1. e4 e5"));
  const { tree } = result.current!;
  act(() => result.current!.setTree(deleteVariation(tree, tree.root.next!.id)));
  expect(result.current!.livePath.map((n) => n.san)).toEqual(["", "e4", "e5"]);
});

it("appends annotations to the current move", () => {
  const { result } = setup(makeGame("a", "1. e4"));
  act(() => result.current!.annotate("first"));
  act(() => result.current!.annotate("second"));
  expect(result.current!.node.comment).toBe("first\n\nsecond");
});
