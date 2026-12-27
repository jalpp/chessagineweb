/**
 * Integration tests for AnalysisChatPanel — the compact, toggleable
 * "Chat" section in AgineAnalysisView (game review + position pages).
 *
 * Runs through the REAL @assistant-ui/react + @assistant-ui/react-ai-sdk
 * stack against a mocked fetch (see helpers.ts), same approach as
 * chatIntegration.test.tsx, so it exercises the actual runtime wiring —
 * not just the component in isolation.
 *
 * @/context/ThemeContext and @/context/KnowledgeContext are mocked
 * rather than rendered for real: the real ThemeProvider does its own
 * localStorage/MUI-theme dance that's orthogonal to what this file tests, and
 * the real KnowledgeProvider loads IndexedDB cards
 * on mount. Mocking both keeps these tests focused on AnalysisChatPanel's
 * own behavior instead of re-testing those providers.
 */
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

import { buildTextResponse } from "./helpers";
import AnalysisChatPanel from "@/componets/chat/AnalysisChatPanel";
import { chatThemeVars } from "@/libs/setting/helper";

jest.mock("@/componets/tabs/ModelSetting", () => ({
  __esModule: true,
  default: () => <div data-testid="model-setting" />,
}));

jest.mock("@/componets/tabs/KnowledgePanel", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) =>
    open ? <div data-testid="knowledge-panel" /> : null,
}));

jest.mock("@/context/ThemeContext", () => ({
  useTheme: jest.fn(),
}));

jest.mock("@/context/KnowledgeContext", () => ({
  KnowledgeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useKnowledge: jest.fn(),
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { useTheme } = require("@/context/ThemeContext");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { useKnowledge } = require("@/context/KnowledgeContext");

const START_FEN = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

const noKnowledge = {
  selectedIds: new Set<string>(),
  buildKnowledgeContext: () => null,
};

function mockFetchOnce(handler: (url: string, init: any) => Response) {
  const fetchMock = jest.fn(async (url: any, init: any) => handler(String(url), init));
  (global as any).fetch = fetchMock;
  return fetchMock;
}

/** Fetch mock that only answers /api/chat — anything else 404s, so a stray
 *  call to another endpoint fails loudly instead of being
 *  silently absorbed by a catch-all mock. */
function mockChatFetch(reply: () => Response) {
  return mockFetchOnce((url) => {
    if (url.includes("/api/chat")) return reply();
    return new Response("not mocked", { status: 404 });
  });
}

beforeEach(() => {
  window.localStorage.clear();
  (useTheme as jest.Mock).mockReturnValue({ currentTheme: "dark", setTheme: jest.fn() });
  (useKnowledge as jest.Mock).mockReturnValue(noKnowledge);
});

afterEach(() => {
  jest.restoreAllMocks();
});

it("allows guest users to chat without a sign-in gate", () => {
  render(<AnalysisChatPanel mode="position" fen={START_FEN} />);

  expect(screen.getByText(/guest chat/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/ask agine about this/i)).toBeInTheDocument();
});

it("shows the same 'Agine can make mistakes' disclaimer as the standalone chat page on the empty thread", async () => {
  render(<AnalysisChatPanel mode="position" fen={START_FEN} />);

  expect(await screen.findByText(/⚠️ Disclaimer/i)).toBeInTheDocument();
  expect(
    screen.getByText(/chessagine is a chess buddy ai, not a formal coach or an authority/i),
  ).toBeInTheDocument();
});

it("sends the board context (FEN + engine lines) alongside a typed message, and marks the request as panel mode", async () => {
  const user = userEvent.setup();
  const fetchMock = mockChatFetch(() => buildTextResponse("Central pawn tension, good square for the knight."));

  render(
    <AnalysisChatPanel
      mode="position"
      fen={START_FEN}
      stockfishLines={["Line 1: +0.32 - e4 e5 Nf3"]}
    />,
  );

  const input = screen.getByPlaceholderText(/ask agine about this/i);
  await user.click(input);
  await user.type(input, "what's the plan here?");
  await user.keyboard("{Enter}");

  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  const [, init] = fetchMock.mock.calls[0];
  const body = JSON.parse(init.body as string);

  expect(body.boardContext).toContain(START_FEN);
  expect(body.boardContext).toContain("Line 1: +0.32 - e4 e5 Nf3");
  expect(body.apiSettings.model).toBeTruthy();
  // Tells the API route to build the agent with the restricted "panel"
  // ToolMode (no board/game-loading render tools — see
  // src/mastra/agents/toolMode.ts) instead of the standalone chat page's
  // full tool set.
  expect(body.panelMode).toBe(true);

  await waitFor(() => {
    expect(screen.getByText(/central pawn tension/i)).toBeInTheDocument();
  });
});

it("sends a pending prompt once with the board context and reports it as sent", async () => {
  const fetchMock = mockChatFetch(() => buildTextResponse("It grabs the center."));
  const onPromptSent = jest.fn();

  function Host() {
    const [prompt, setPrompt] = React.useState<string | null>("Quickly explain 1. e4");
    return (
      <AnalysisChatPanel
        mode="game"
        fen={START_FEN}
        netPredictions={["Maia 3 (1600): e5 40.0%"]}
        pendingPrompt={prompt}
        onPromptSent={() => {
          onPromptSent();
          setPrompt(null);
        }}
      />
    );
  }
  render(<Host />);

  expect(await screen.findByText(/it grabs the center/i)).toBeInTheDocument();
  expect(onPromptSent).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
  expect(JSON.stringify(body.messages)).toContain("Quickly explain 1. e4");
  expect(body.boardContext).toContain("Maia 3 (1600): e5 40.0%");
});

it("includes game-mode context (PGN, move history) only when in game mode", async () => {
  const user = userEvent.setup();
  const fetchMock = mockChatFetch(() => buildTextResponse("Nf3 develops and prepares to castle."));

  render(
    <AnalysisChatPanel
      mode="game"
      fen={START_FEN}
      pgn="1. e4 e5 2. Nf3"
      moveHistorySan={["e4", "e5"]}
      currentPly={2}
      currentMoveSan="e5"
      currentMoveQuality="Book"
    />,
  );

  const input = screen.getByPlaceholderText(/ask agine about this/i);
  await user.click(input);
  await user.type(input, "why is Nf3 good?");
  await user.keyboard("{Enter}");

  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  const [, init] = fetchMock.mock.calls[0];
  const body = JSON.parse(init.body as string);

  expect(body.boardContext).toContain("Reviewing a game");
  expect(body.boardContext).toContain("1. e4 e5 2. Nf3");
  expect(body.boardContext).toContain("Moves so far: e4 e5");
  expect(body.boardContext).toContain("Move just played: e5 (Book)");
});

it("shows an 'Add to notation' action on assistant replies when onInsertAnnotation is provided, and calls it with the reply text", async () => {
  const user = userEvent.setup();
  mockChatFetch(() => buildTextResponse("Nf3 develops toward the center."));
  const onInsertAnnotation = jest.fn();

  render(
    <AnalysisChatPanel
      mode="game"
      fen={START_FEN}
      pgn="1. e4 e5 2. Nf3"
      onInsertAnnotation={onInsertAnnotation}
    />,
  );

  const input = screen.getByPlaceholderText(/ask agine about this/i);
  await user.click(input);
  await user.type(input, "why Nf3?");
  await user.keyboard("{Enter}");

  await waitFor(() => {
    expect(screen.getByText(/nf3 develops toward the center/i)).toBeInTheDocument();
  });

  const addButton = await screen.findByRole("button", { name: /add this to the move's notation/i });
  await user.click(addButton);

  expect(onInsertAnnotation).toHaveBeenCalledWith(
    expect.stringContaining("Nf3 develops toward the center."),
  );
});

it("does not show an 'Add to notation' action when onInsertAnnotation is not provided (e.g. position page)", async () => {
  const user = userEvent.setup();
  mockChatFetch(() => buildTextResponse("This is an isolated queen's pawn structure."));

  render(<AnalysisChatPanel mode="position" fen={START_FEN} />);

  const input = screen.getByPlaceholderText(/ask agine about this/i);
  await user.click(input);
  await user.type(input, "what's the pawn structure?");
  await user.keyboard("{Enter}");

  await waitFor(() => {
    expect(screen.getByText(/isolated queen's pawn structure/i)).toBeInTheDocument();
  });

  expect(
    screen.queryByRole("button", { name: /add this to the move's notation/i }),
  ).not.toBeInTheDocument();
});

describe("theme adaptation", () => {
  it("applies the dark theme's CSS variables so message text isn't black-on-dark", () => {
    (useTheme as jest.Mock).mockReturnValue({ currentTheme: "dark", setTheme: jest.fn() });
    render(<AnalysisChatPanel mode="position" fen={START_FEN} />);

    const themeRoot = screen.getByTestId("chat-theme-root");
    const darkVars = chatThemeVars.dark as Record<string, string>;
    expect(themeRoot).toHaveStyle({ "--foreground": darkVars["--foreground"] });
    expect(themeRoot).toHaveStyle({ "--background": darkVars["--background"] });
  });

  it("applies the light theme's CSS variables when that's the active theme", () => {
    (useTheme as jest.Mock).mockReturnValue({ currentTheme: "light", setTheme: jest.fn() });
    render(<AnalysisChatPanel mode="position" fen={START_FEN} />);

    const themeRoot = screen.getByTestId("chat-theme-root");
    const lightVars = chatThemeVars.light as Record<string, string>;
    expect(themeRoot).toHaveStyle({ "--foreground": lightVars["--foreground"] });
  });
});

describe("guest knowledge cards", () => {
  it("shows the knowledge icon and opens the picker for guest users", async () => {
    const user = userEvent.setup();
    (useKnowledge as jest.Mock).mockReturnValue({
      selectedIds: new Set(["card-1", "card-2"]),
      buildKnowledgeContext: () => "card 1 content\n\ncard 2 content",
    });

    render(<AnalysisChatPanel mode="position" fen={START_FEN} />);

    expect(screen.getByText("2")).toBeInTheDocument(); // badge count
    expect(screen.queryByTestId("knowledge-panel")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /chess knowledge cards/i }));
    expect(screen.getByTestId("knowledge-panel")).toBeInTheDocument();
  });

  it("sends selected knowledge card content as chat context for guest users", async () => {
    const user = userEvent.setup();
    (useKnowledge as jest.Mock).mockReturnValue({
      selectedIds: new Set(["card-1"]),
      buildKnowledgeContext: () => "The Sicilian Defense: 1.e4 c5, sharp and combative.",
    });
    const fetchMock = mockChatFetch(() => buildTextResponse("Good line against the Sicilian."));

    render(<AnalysisChatPanel mode="position" fen={START_FEN} />);
    const input = screen.getByPlaceholderText(/ask agine about this/i);
    await user.click(input);
    await user.type(input, "what should I play?");
    await user.keyboard("{Enter}");

    await waitFor(() => {
      const chatCall = fetchMock.mock.calls.find(([url]) => String(url).includes("/api/chat"));
      expect(chatCall).toBeDefined();
    });
    const chatCall = fetchMock.mock.calls.find(([url]) => String(url).includes("/api/chat"))!;
    const body = JSON.parse(chatCall[1].body as string);
    expect(body.knowledgeContext).toContain("Sicilian Defense");
  });
});
