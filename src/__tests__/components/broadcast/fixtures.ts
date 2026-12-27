import { BroadcastEntry, parseBroadcastGame } from "@/libs/lichess/broadcast";

export function makeGame(id: string, moves: string, headers: Record<string, string> = {}) {
  const tags = { White: `White ${id}`, Black: `Black ${id}`, Result: "*", GameURL: `x/${id}`, ...headers };
  const head = Object.entries(tags).map(([k, v]) => `[${k} "${v}"]`).join("\n");
  return parseBroadcastGame(`${head}\n\n${moves} *`);
}

export function makeEntry(id: string, round: Partial<BroadcastEntry["round"]> = {}): BroadcastEntry {
  return {
    tour: { id, name: `Tour ${id}`, slug: id },
    round: { id: `round-${id}`, name: "Round 1", slug: "round-1", ...round },
  };
}
