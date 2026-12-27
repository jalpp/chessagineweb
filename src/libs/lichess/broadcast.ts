import { extractGameInfo } from "@/libs/game/helper";

const LICHESS_BASE = "https://lichess.org";
const GAME_SEPARATOR = /\n{3,}/;
const SUPPORTED_VARIANTS = new Set(["Standard", "From Position"]);

export interface BroadcastTour {
  id: string;
  name: string;
  slug: string;
  tier?: number;
  info?: {
    format?: string;
    tc?: string;
    location?: string;
    players?: string;
  };
}

export interface BroadcastRound {
  id: string;
  name: string;
  slug: string;
  ongoing?: boolean;
  finished?: boolean;
  startsAt?: number;
}

export interface BroadcastEntry {
  tour: BroadcastTour;
  round: BroadcastRound;
  /** Round Lichess recommends opening when `round` has not started yet. */
  roundToLink?: BroadcastRound;
}

export interface TopBroadcasts {
  active: BroadcastEntry[];
  upcoming: BroadcastEntry[];
  past: {
    currentPageResults: BroadcastEntry[];
    nextPage: number | null;
  };
}

export interface BroadcastGame {
  id: string;
  pgn: string;
  headers: Record<string, string>;
  supported: boolean;
}

async function fetchLichess(path: string, signal?: AbortSignal): Promise<Response> {
  const res = await fetch(`${LICHESS_BASE}${path}`, { signal });
  if (!res.ok) {
    throw new Error(`Lichess broadcast request failed (${res.status})`);
  }
  return res;
}

export async function fetchTopBroadcasts(page = 1, signal?: AbortSignal): Promise<TopBroadcasts> {
  const res = await fetchLichess(`/api/broadcast/top?page=${page}`, signal);
  return res.json();
}

export async function fetchBroadcastRounds(
  tourId: string,
  signal?: AbortSignal,
): Promise<BroadcastRound[]> {
  const res = await fetchLichess(`/api/broadcast/${tourId}`, signal);
  const data = await res.json();
  return data.rounds ?? [];
}

export function parseBroadcastGame(pgn: string): BroadcastGame {
  const headers = extractGameInfo(pgn);
  const id =
    headers.GameURL?.split("/").pop() ||
    [headers.Round, headers.White, headers.Black].join("-");
  return {
    id,
    pgn,
    headers,
    supported: !headers.Variant || SUPPORTED_VARIANTS.has(headers.Variant),
  };
}

function parseGames(pgns: string[]): BroadcastGame[] {
  return pgns
    .map((pgn) => pgn.trim())
    .filter((pgn) => pgn.startsWith("["))
    .map(parseBroadcastGame);
}

export async function fetchRoundGames(
  roundId: string,
  signal?: AbortSignal,
): Promise<BroadcastGame[]> {
  const res = await fetchLichess(`/api/broadcast/round/${roundId}.pgn`, signal);
  return parseGames((await res.text()).split(GAME_SEPARATOR));
}

/**
 * Lichess first sends every game of the round, then re-sends a game's whole
 * PGN each time it changes. Yields an empty batch on connect, then the games
 * completed by each chunk.
 */
export async function* streamRoundGames(
  roundId: string,
  signal?: AbortSignal,
): AsyncGenerator<BroadcastGame[]> {
  const res = await fetchLichess(`/api/stream/broadcast/round/${roundId}.pgn`, signal);
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  yield [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split(GAME_SEPARATOR);
    buffer = parts.pop() ?? "";
    const games = parseGames(parts);
    if (games.length > 0) yield games;
  }
}

export function upsertGames(games: BroadcastGame[], updates: BroadcastGame[]): BroadcastGame[] {
  const byId = new Map(games.map((game) => [game.id, game]));
  let changed = false;
  for (const update of updates) {
    if (byId.get(update.id)?.pgn === update.pgn) continue;
    byId.set(update.id, update);
    changed = true;
  }
  return changed ? [...byId.values()] : games;
}
