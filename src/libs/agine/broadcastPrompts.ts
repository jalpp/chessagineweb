export type BroadcastPromptKind = "explain" | "predict" | "full";

export const BROADCAST_PROMPT_LABELS: Record<BroadcastPromptKind, string> = {
  explain: "Explain move",
  predict: "Predict next move",
  full: "Full analysis",
};

export function buildBroadcastPrompt(
  kind: BroadcastPromptKind,
  position: { ply: number; san: string; fen: string },
): string {
  const { ply, san, fen } = position;
  const sideToMove = fen.split(" ")[1] === "b" ? "Black" : "White";
  const move = san
    ? `${Math.ceil(ply / 2)}${ply % 2 === 1 ? "." : "..."} ${san}`
    : "the starting position";

  switch (kind) {
    case "explain":
      return `Quickly explain ${move} in 2-3 sentences: the idea behind it and whether Stockfish approves.`;
    case "predict":
      return `After ${move}, what will ${sideToMove} play next? Compare the Maia and Leela predictions with Stockfish's best move.`;
    case "full":
      return `Give a full analysis after ${move}: the Stockfish evaluation and best line, the moves Maia and Leela expect from ${sideToMove}, and the plans for both sides in plain words.`;
  }
}
