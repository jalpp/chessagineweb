import { formatNetPredictions } from "../formatPredictions";

const FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

it("lists each net's top three moves in SAN, most likely first", () => {
  const policy = { a3: 0.01, d4: 0.3, e2e4: 0.5, Nf3: 0.1 };
  expect(
    formatNetPredictions(
      { maia3: { maia_kdd_1600: { value: 0.5, policy } }, bigLeela: { value: 0.5, policy: { d4: 0.6 } } },
      FEN,
    ),
  ).toEqual(["Maia 3 (1600): e4 50.0%, d4 30.0%, Nf3 10.0%", "Leela: d4 60.0%"]);
});

it("returns nothing when no net has results", () => {
  expect(formatNetPredictions({}, FEN)).toEqual([]);
});
