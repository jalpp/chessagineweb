import {
  fetchBroadcastRounds, fetchRoundGames, fetchTopBroadcasts,
  parseBroadcastGame, streamRoundGames, upsertGames,
} from "../broadcast";

const pgn = (id: string, moves: string, variant = "Standard") =>
  `[Event "Open"]\n[White "Anna"]\n[Black "Ben"]\n[Variant "${variant}"]\n` +
  `[GameURL "https://lichess.org/broadcast/open/round-1/roundid1/${id}"]\n\n${moves} *`;

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

function streamResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
        controller.close();
      },
    }),
  );
}

describe("parseBroadcastGame", () => {
  it("reads the id and headers", () => {
    const game = parseBroadcastGame(pgn("game1", "1. e4"));
    expect(game).toMatchObject({ id: "game1", supported: true });
    expect(game.headers.White).toBe("Anna");
  });

  it("falls back to round and players when there is no game URL", () => {
    expect(parseBroadcastGame('[Round "1.2"]\n[White "Anna"]\n[Black "Ben"]').id).toBe("1.2-Anna-Ben");
  });

  it("marks variants chess.js cannot play as unsupported", () => {
    expect(parseBroadcastGame(pgn("game1", "1. e4", "Chess960")).supported).toBe(false);
  });
});

describe("Lichess requests", () => {
  it("requests the given page of top broadcasts", async () => {
    fetchMock.mockResolvedValue(Response.json({ active: [] }));
    await expect(fetchTopBroadcasts(2)).resolves.toEqual({ active: [] });
    expect(fetchMock.mock.calls[0][0]).toBe("https://lichess.org/api/broadcast/top?page=2");
  });

  it("returns a tournament's rounds", async () => {
    fetchMock.mockResolvedValue(Response.json({ rounds: [{ id: "r1" }] }));
    await expect(fetchBroadcastRounds("tour1")).resolves.toEqual([{ id: "r1" }]);
  });

  it("splits a round export into games", async () => {
    fetchMock.mockResolvedValue(new Response(`${pgn("a", "1. e4")}\n\n\n${pgn("b", "1. d4")}\n\n\n`));
    expect((await fetchRoundGames("r1")).map((g) => g.id)).toEqual(["a", "b"]);
  });

  it("throws on an error status", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 429 }));
    await expect(fetchTopBroadcasts()).rejects.toThrow("429");
  });
});

describe("streamRoundGames", () => {
  it("yields on connect, then each game as soon as its PGN is complete", async () => {
    const first = `${pgn("a", "1. e4")}\n\n\n`;
    fetchMock.mockResolvedValue(
      streamResponse([first.slice(0, 40), first.slice(40), "\n", `${pgn("a", "1. e4 e5")}\n\n\n`]),
    );
    const batches: string[][] = [];
    for await (const games of streamRoundGames("r1")) batches.push(games.map((g) => g.pgn));
    expect(batches).toEqual([[], [pgn("a", "1. e4")], [pgn("a", "1. e4 e5")]]);
  });
});

describe("upsertGames", () => {
  const a = parseBroadcastGame(pgn("a", "1. e4"));
  const b = parseBroadcastGame(pgn("b", "1. d4"));

  it("replaces changed games in place and appends new ones", () => {
    const updated = parseBroadcastGame(pgn("a", "1. e4 e5"));
    expect(upsertGames([a], [b, updated])).toEqual([updated, b]);
  });

  it("returns the same array when nothing changed", () => {
    const games = [a];
    expect(upsertGames(games, [{ ...a }])).toBe(games);
  });
});
