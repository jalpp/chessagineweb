import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BroadcastGameView from "@/componets/broadcast/BroadcastGameView";
import { useLiveGameTree } from "@/hooks/useLiveGameTree";
import { applyUciMove } from "@/lib/moveUtils";
import { BroadcastGame } from "@/libs/lichess/broadcast";
import { makeGame } from "./fixtures";

const mockBoard = jest.fn();
const mockAnalysis = jest.fn();
const mockSaveSettings = jest.fn();
const mockGenerateReview = jest.fn();
const mockAnalyzeTheme = jest.fn();

jest.mock("@/hooks/useAgine", () => ({
  __esModule: true,
  default: () => ({ gameReview: [], engine: {}, generateGameReview: mockGenerateReview }),
}));
jest.mock("@/hooks/useGameTheme", () => ({
  useGameTheme: () => ({ gameReviewTheme: null, analyzeGameTheme: mockAnalyzeTheme }),
}));
jest.mock("@/context/SettingContext", () => ({
  useSettings: () => ({ saveSettings: mockSaveSettings }),
}));
jest.mock("@/componets/analysis/AiChessboard", () => ({
  __esModule: true,
  default: (props: unknown) => { mockBoard(props); return null; },
}));
jest.mock("@/componets/analysis/AgineAnalysisView", () => ({
  __esModule: true,
  default: (props: unknown) => { mockAnalysis(props); return null; },
}));

const board = () => mockBoard.mock.lastCall[0];
const analysis = () => mockAnalysis.mock.lastCall[0];
const game = makeGame("a", "1. e4 { [%clk 1:00:00] } e5");

function Host({ game }: { game: BroadcastGame }) {
  const live = useLiveGameTree(game);
  return live && <BroadcastGameView game={game} live={live} />;
}

beforeAll(() => {
  Element.prototype.scrollIntoView = jest.fn();
});
beforeEach(() => jest.clearAllMocks());

it("plays a local move and returns to the live position", async () => {
  render(<Host game={game} />);
  const liveFen = board().fen;

  act(() => board().setFen(applyUciMove(liveFen, "g1f3")));
  expect(screen.getByText("Local analysis")).toBeInTheDocument();
  expect(analysis().positionMoveHistorySan).toEqual(["e4", "e5", "Nf3"]);
  expect(analysis().moves).toEqual(["e4", "e5"]);

  await userEvent.click(screen.getByRole("button", { name: "Back to live" }));
  expect(board().fen).toBe(liveFen);
});

it("follows a newly broadcast move", () => {
  const { rerender } = render(<Host game={game} />);
  rerender(<Host game={makeGame("a", "1. e4 e5 2. Nf3")} />);
  expect(analysis().moves).toEqual(["e4", "e5", "Nf3"]);
  expect(screen.getByText("Latest move")).toBeInTheDocument();
});

it("asks Agine about the current move in the chat panel", async () => {
  render(<Host game={game} />);
  await userEvent.click(screen.getByRole("button", { name: "Explain move" }));
  expect(mockSaveSettings).toHaveBeenCalledWith({ analysis_show_chat: true });
  expect(analysis().pendingPrompt).toContain("1... e5");
  expect(analysis().pgnText).toBe("1. e4 e5 *");

  act(() => analysis().onPromptSent());
  expect(analysis().pendingPrompt).toBeNull();
});

it("steps through moves with the arrow keys", async () => {
  render(<Host game={game} />);
  await userEvent.keyboard("{ArrowLeft}");
  expect(analysis().currentMoveIndex).toBe(1);
  await userEvent.keyboard("{ArrowRight}");
  expect(analysis().currentMoveIndex).toBe(2);
});

it("runs a game review on the broadcast moves only", async () => {
  render(<Host game={game} />);
  act(() => analysis().onPlayMove("g1f3"));
  await userEvent.click(screen.getByRole("button", { name: "Run Game Review" }));
  expect(mockGenerateReview).toHaveBeenCalledWith(["e4", "e5"], undefined);
  expect(mockAnalyzeTheme).toHaveBeenCalledWith(game.pgn, undefined);
});
