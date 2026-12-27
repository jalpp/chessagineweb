import { UseMaiaEngineResult, MaiaEvaluation, uciToSan } from "@/libs/nets/types";
import { maiaModelKey } from "@/libs/nets/humanEvalBar";

const CHAT_MAIA_RATINGS = [1200, 1600, 2000, 2400];
const TOP_MOVES = 3;

function formatTopMoves(evaluation: MaiaEvaluation, fen: string): string {
  return Object.entries(evaluation.policy)
    .sort(([, a], [, b]) => b - a)
    .slice(0, TOP_MOVES)
    .map(([move, probability]) => `${uciToSan(move, fen)} ${(probability * 100).toFixed(1)}%`)
    .join(", ");
}

export function formatNetPredictions(
  evaluations: UseMaiaEngineResult["sanEvaluations"],
  fen: string,
): string[] {
  const nets: Array<[string, MaiaEvaluation | null | undefined]> = [
    ...CHAT_MAIA_RATINGS.map((rating): [string, MaiaEvaluation | undefined] => [
      `Maia 3 (${rating})`,
      evaluations.maia3?.[maiaModelKey(rating)],
    ]),
    ["Leela", evaluations.bigLeela],
    ["Elite Leela", evaluations.elitemaia],
  ];
  return nets.flatMap(([name, evaluation]) => {
    const moves = evaluation ? formatTopMoves(evaluation, fen) : "";
    return moves ? [`${name}: ${moves}`] : [];
  });
}
