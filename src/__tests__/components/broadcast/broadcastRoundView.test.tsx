import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BroadcastRoundView from "@/componets/broadcast/BroadcastRoundView";
import { useBroadcastRound } from "@/hooks/useBroadcastRound";
import { BroadcastGame, fetchBroadcastRounds } from "@/libs/lichess/broadcast";
import { makeEntry, makeGame } from "./fixtures";

jest.mock("@/hooks/useBroadcastRound", () => ({ useBroadcastRound: jest.fn() }));
jest.mock("@/libs/lichess/broadcast", () => ({
  ...jest.requireActual("@/libs/lichess/broadcast"),
  fetchBroadcastRounds: jest.fn(),
}));
jest.mock("@/componets/broadcast/BroadcastGameView", () => ({
  __esModule: true,
  default: ({ game, children }: { game: BroadcastGame; children: React.ReactNode }) => (
    <><div data-testid="game">{game.id}</div>{children}</>
  ),
}));

const useRound = useBroadcastRound as jest.Mock;
const entry = makeEntry("t");
const nextRound = { id: "r2", name: "Round 2", slug: "round-2", finished: true };

beforeEach(() => {
  (fetchBroadcastRounds as jest.Mock).mockResolvedValue([entry.round, nextRound]);
  useRound.mockReturnValue({
    games: [makeGame("a", "1. e4"), makeGame("b", "1. d4")], status: "live", error: null,
  });
});

it("opens the first game and switches to another", async () => {
  render(<BroadcastRoundView entry={entry} onBack={jest.fn()} />);
  expect(await screen.findByTestId("game")).toHaveTextContent("a");
  await userEvent.click(screen.getByText("White b"));
  expect(screen.getByTestId("game")).toHaveTextContent("b");
});

it("prefers an ongoing game over a finished one", async () => {
  useRound.mockReturnValue({
    games: [makeGame("a", "1. e4", { Result: "1-0" }), makeGame("b", "1. d4")], status: "live", error: null,
  });
  render(<BroadcastRoundView entry={entry} onBack={jest.fn()} />);
  expect(await screen.findByTestId("game")).toHaveTextContent("b");
});

it("switches rounds", async () => {
  render(<BroadcastRoundView entry={entry} onBack={jest.fn()} />);
  await userEvent.click(await screen.findByRole("combobox"));
  await userEvent.click(await screen.findByRole("option", { name: "Round 2" }));
  expect(useRound).toHaveBeenLastCalledWith("r2", true);
});

it("opens the round Lichess links to and goes back", async () => {
  const onBack = jest.fn();
  render(<BroadcastRoundView entry={{ ...entry, roundToLink: nextRound }} onBack={onBack} />);
  expect(useRound).toHaveBeenCalledWith("r2", true);
  await userEvent.click(await screen.findByRole("button", { name: "Broadcasts" }));
  expect(onBack).toHaveBeenCalled();
});

it("shows connection errors", async () => {
  useRound.mockReturnValue({ games: [], status: "reconnecting", error: "Connection lost" });
  render(<BroadcastRoundView entry={entry} onBack={jest.fn()} />);
  expect(await screen.findByText("Connection lost")).toBeInTheDocument();
});
