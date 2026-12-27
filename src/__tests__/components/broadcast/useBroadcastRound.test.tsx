import { act, renderHook, waitFor } from "@testing-library/react";
import { useBroadcastRound } from "@/hooks/useBroadcastRound";
import { fetchRoundGames, streamRoundGames } from "@/libs/lichess/broadcast";
import { makeGame } from "./fixtures";

jest.mock("@/libs/lichess/broadcast", () => ({
  ...jest.requireActual("@/libs/lichess/broadcast"),
  fetchRoundGames: jest.fn(),
  streamRoundGames: jest.fn(),
}));

const fetchGames = fetchRoundGames as jest.Mock;
const streamGames = streamRoundGames as jest.Mock;

beforeEach(() => jest.resetAllMocks());
afterEach(() => jest.useRealTimers());

it("loads a finished round once without streaming", async () => {
  fetchGames.mockResolvedValue([makeGame("a", "1. e4")]);
  const { result } = renderHook(() => useBroadcastRound("r1", true));
  await waitFor(() => expect(result.current.status).toBe("finished"));
  expect(result.current.games).toHaveLength(1);
  expect(streamGames).not.toHaveBeenCalled();
});

it("applies streamed updates and aborts on unmount", async () => {
  streamGames.mockImplementation(async function* () {
    yield [makeGame("a", "1. e4")];
    yield [makeGame("a", "1. e4 e5")];
    await new Promise(() => {});
  });
  const { result, unmount } = renderHook(() => useBroadcastRound("r1", false));
  await waitFor(() => expect(result.current.games[0]?.pgn).toContain("e4 e5"));
  expect(result.current.status).toBe("live");

  unmount();
  expect(streamGames.mock.calls[0][1].aborted).toBe(true);
});

it("reconnects after the stream fails", async () => {
  jest.useFakeTimers();
  streamGames
    .mockImplementationOnce(async function* () { throw new Error("lost"); })
    .mockImplementationOnce(async function* () { yield []; await new Promise(() => {}); });
  const { result } = renderHook(() => useBroadcastRound("r1", false));

  await act(() => jest.advanceTimersByTimeAsync(0));
  expect(result.current).toMatchObject({ status: "reconnecting", error: "lost" });
  await act(() => jest.advanceTimersByTimeAsync(5_000));
  expect(result.current).toMatchObject({ status: "live", error: null });
});
