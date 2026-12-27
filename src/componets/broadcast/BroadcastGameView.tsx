import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, FormControlLabel, Stack, Switch, Typography } from "@mui/material";
import { Chess } from "chess.js";
import useAgine from "@/hooks/useAgine";
import { useGameTheme } from "@/hooks/useGameTheme";
import { LiveGame } from "@/hooks/useLiveGameTree";
import { useSettings } from "@/context/SettingContext";
import AiChessboardPanel from "@/componets/analysis/AiChessboard";
import AgineAnalysisView from "@/componets/analysis/AgineAnalysisView";
import AnnotatedMoveList from "@/componets/tabs/AnonatedMoveList";
import { BroadcastGame } from "@/libs/lichess/broadcast";
import { sanPath, splitNodeComment } from "@/lib/liveTree";
import {
  BROADCAST_PROMPT_LABELS, BroadcastPromptKind, buildBroadcastPrompt,
} from "@/libs/agine/broadcastPrompts";

const CHAT_SECTION_ID = 8;
const PROMPT_KINDS = Object.keys(BROADCAST_PROMPT_LABELS) as BroadcastPromptKind[];
const noop = () => {};

interface BroadcastGameViewProps {
  game: BroadcastGame;
  live: LiveGame;
  /** Game picker shown under the move list. */
  children?: React.ReactNode;
}

export default function BroadcastGameView({ game, live, children }: BroadcastGameViewProps) {
  const {
    tree, node, livePath, isAtLive, isOnLiveLine,
    navigate, goToLive, setTree, playFen, playMoves, annotate,
  } = live;
  const { fen, ply } = node;

  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState(CHAT_SECTION_ID);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const { saveSettings } = useSettings();

  const agine = useAgine(
    fen, "game", autoAnalysis, undefined, "full", true, `agine_broadcast_review_${game.id}`,
  );
  const { gameReviewTheme, analyzeGameTheme } = useGameTheme(`agine_broadcast_theme_${game.id}`);
  const { gameReview, gameReviewLoading, generateGameReview, setStockfishAnalysisResult } = agine;

  const board = useMemo(() => new Chess(fen), [fen]);
  const moves = useMemo(() => livePath.slice(1).map((n) => n.san), [livePath]);
  const currentLine = useMemo(() => sanPath(tree, tree.cursor), [tree]);
  // Clock and eval comments would crowd the engine lines out of the chat context.
  const chatPgn = useMemo(() => {
    const plain = new Chess(livePath[0].fen);
    moves.forEach((san) => plain.move(san));
    return plain.pgn().replace(/^\[.*\]\s*/gm, "");
  }, [livePath, moves]);
  const { comment, clock } = splitNodeComment(node.comment);
  const startFen = game.headers.FEN;

  let lastNode = node;
  while (lastNode.next) lastNode = lastNode.next;

  const goToPrevious = useCallback(() => {
    if (node.parent) navigate(node.parent.id);
  }, [node, navigate]);
  const goToNext = useCallback(() => {
    if (node.next) navigate(node.next.id);
  }, [node, navigate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToPrevious, goToNext]);

  const askAgine = (kind: BroadcastPromptKind) => {
    saveSettings({ analysis_show_chat: true });
    setActiveAnalysisTab(CHAT_SECTION_ID);
    setPendingPrompt(buildBroadcastPrompt(kind, node));
  };
  const clearPendingPrompt = useCallback(() => setPendingPrompt(null), []);

  const runGameReview = () => {
    void generateGameReview(moves, startFen);
    void analyzeGameTheme(game.pgn, startFen);
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" },
        flex: 1,
        minHeight: 0,
        overflow: { xs: "visible", md: "hidden" },
      }}
    >
      <Box sx={{ order: { xs: 3, md: 1 }, overflowY: "auto", p: 1, borderRight: 1, borderColor: "divider" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <FormControlLabel
            control={
              <Switch size="small" checked={autoAnalysis} onChange={(e) => setAutoAnalysis(e.target.checked)} />
            }
            label={<Typography variant="caption">Auto-Analysis</Typography>}
          />
          {gameReview.length < moves.length && (
            <Button size="small" onClick={runGameReview} disabled={gameReviewLoading || !agine.engine}>
              {gameReviewLoading ? "Analysing…" : gameReview.length > 0 ? "Update Game Review" : "Run Game Review"}
            </Button>
          )}
        </Stack>
        <AgineAnalysisView
          activeAnalysisTab={activeAnalysisTab} setActiveAnalysisTab={setActiveAnalysisTab}
          isGameReviewMode fen={fen} autoAnalysis={autoAnalysis}
          stockfishAnalysisResult={agine.stockfishAnalysisResult} stockfishLoading={agine.stockfishLoading}
          engineDepth={agine.engineDepth} setEngineDepth={agine.setEngineDepth}
          engineLines={agine.engineLines} setEngineLines={agine.setEngineLines}
          engine={agine.engine} analyzeWithStockfish={agine.analyzeWithStockfish}
          formatEvaluation={agine.formatEvaluation} formatPrincipalVariation={agine.formatPrincipalVariation}
          evaluations={agine.evaluations} sanEvaluations={agine.sanEvaluations}
          evaluationsFen={agine.evaluationsFen} isLoading={agine.isNetLoading} Maiaerror={null}
          openingLoading={agine.openingLoading} openingData={agine.openingData}
          lichessOpeningData={agine.lichessOpeningData} lichessOpeningLoading={agine.lichessOpeningLoading}
          chessdbdata={agine.chessdbdata} queueing={agine.queueing} error={agine.error} loading={agine.loading}
          refetch={agine.refetch} requestAnalysis={agine.requestAnalysis}
          pvResult={agine.pvResult} pvLoading={agine.pvLoading} pvError={agine.pvError} requestPv={agine.requestPv}
          scores={agine.scores} ThemeScoreloading={agine.themeScoreLoading} ThemeScoreerror={agine.themeScoreError}
          moves={moves} currentMoveIndex={ply} goToMove={(index) => livePath[index] && navigate(livePath[index].id)}
          comment={comment} clock={clock} gameInfo={game.headers} pgnText={chatPgn} Customfen={startFen}
          gameReview={gameReview} gameReviewTheme={gameReviewTheme} generateGameReview={generateGameReview}
          gameReviewLoading={gameReviewLoading} gameReviewProgress={agine.gameReviewProgress}
          positionMoveHistorySan={currentLine}
          onPlayMove={(uci) => playMoves([uci])} onAppendMoves={playMoves}
          onInsertAnnotation={annotate}
          pendingPrompt={pendingPrompt} onPromptSent={clearPendingPrompt}
        />
      </Box>

      <Box sx={{ order: { xs: 1, md: 2 }, overflowY: "auto", p: 1, borderRight: 1, borderColor: "divider" }}>
        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ mb: 1 }}>
          <Chip
            size="small"
            color={isAtLive ? "success" : "default"}
            label={isAtLive ? "Latest move" : isOnLiveLine ? "Earlier move" : "Local analysis"}
          />
          {!isAtLive && <Button size="small" onClick={goToLive}>Back to live</Button>}
        </Stack>
        <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 1 }}>
          {PROMPT_KINDS.map((kind) => (
            <Button
              key={kind} size="small" variant="outlined"
              disabled={pendingPrompt !== null} onClick={() => askAgine(kind)}
            >
              {BROADCAST_PROMPT_LABELS[kind]}
            </Button>
          ))}
        </Stack>
        <AiChessboardPanel
          boardId="broadcast-board" gameReviewMode hideBuiltInMoveList
          game={board} fen={fen} setGame={noop} setFen={playFen} gameInfo={game.headers}
          autoAnalysis={autoAnalysis} engine={agine.engine} llmLoading={agine.llmLoading}
          moveSquares={autoAnalysis ? agine.moveSquares : {}} setMoveSquares={agine.setMoveSquares}
          evaluations={autoAnalysis ? agine.evaluations : {}}
          sanEvaluations={autoAnalysis ? agine.sanEvaluations : {}}
          maiaLoading={autoAnalysis && agine.isNetLoading}
          stockfishAnalysisResult={autoAnalysis ? agine.stockfishAnalysisResult : null}
          setStockfishAnalysisResult={setStockfishAnalysisResult}
          stockfishLoading={autoAnalysis && agine.stockfishLoading}
          analyzeWithStockfish={agine.analyzeWithStockfish}
          openingLoading={agine.openingLoading} setOpeningData={agine.setOpeningData}
          fetchOpeningData={agine.fetchOpeningData}
          reviewMove={isOnLiveLine ? gameReview[ply] : undefined}
          onTreePrevious={goToPrevious} onTreeNext={goToNext}
          onTreeStart={() => navigate(tree.root.id)} onTreeEnd={() => navigate(lastNode.id)}
          treePly={ply} treeMaxPly={lastNode.ply}
        />
      </Box>

      <Box sx={{ order: { xs: 2, md: 3 }, display: "flex", flexDirection: "column", minHeight: 0 }}>
        <Box sx={{ flex: 1, minHeight: 160, maxHeight: { xs: 280, md: "none" }, overflow: "hidden" }}>
          <AnnotatedMoveList
            tree={tree} onTreeChange={setTree} onNavigate={(_fen, nodeId) => navigate(nodeId)}
            headers={game.headers} gameResult={game.headers.Result} gameReview={gameReview}
          />
        </Box>
        <Box sx={{ maxHeight: "40vh", overflowY: "auto", borderTop: 1, borderColor: "divider" }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
