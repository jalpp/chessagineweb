import { buildBroadcastPrompt } from "../broadcastPrompts";

const WHITE_TO_MOVE = "8/8/8/8/8/8/8/8 w - - 0 1";
const BLACK_TO_MOVE = "8/8/8/8/8/8/8/8 b - - 0 1";

it("names the move with its number", () => {
  expect(buildBroadcastPrompt("explain", { ply: 23, san: "Nf3", fen: BLACK_TO_MOVE })).toContain("12. Nf3");
  expect(buildBroadcastPrompt("explain", { ply: 24, san: "Qd5", fen: WHITE_TO_MOVE })).toContain("12... Qd5");
});

it("asks for the side to move's next move from Maia and Stockfish", () => {
  const prompt = buildBroadcastPrompt("predict", { ply: 0, san: "", fen: WHITE_TO_MOVE });
  expect(prompt).toContain("the starting position");
  expect(prompt).toContain("White");
  expect(prompt).toMatch(/Maia.*Stockfish/);
});
