import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Chip, CircularProgress, MenuItem, Select, Stack, Typography,
} from "@mui/material";
import { ArrowBack as ArrowBackIcon } from "@mui/icons-material";
import { useBroadcastRound, BroadcastStatus } from "@/hooks/useBroadcastRound";
import { useLiveGameTree } from "@/hooks/useLiveGameTree";
import { BroadcastEntry, BroadcastRound, fetchBroadcastRounds } from "@/libs/lichess/broadcast";
import BroadcastGameList from "./BroadcastGameList";
import BroadcastGameView from "./BroadcastGameView";

const STATUS_LABELS: Record<BroadcastStatus, string> = {
  connecting: "Connecting…",
  live: "Connected",
  reconnecting: "Reconnecting…",
  finished: "Finished",
};

interface BroadcastRoundViewProps {
  entry: BroadcastEntry;
  onBack: () => void;
}

export default function BroadcastRoundView({ entry, onBack }: BroadcastRoundViewProps) {
  const [round, setRound] = useState<BroadcastRound>(entry.roundToLink ?? entry.round);
  const [rounds, setRounds] = useState<BroadcastRound[]>([round]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchBroadcastRounds(entry.tour.id, controller.signal)
      .then((all) => all.length > 0 && setRounds(all))
      .catch((err) => {
        if (!controller.signal.aborted) console.warn("Failed to load broadcast rounds:", err);
      });
    return () => controller.abort();
  }, [entry.tour.id]);

  const { games, status, error } = useBroadcastRound(round.id, !!round.finished);
  const playable = games.filter((g) => g.supported);
  const game =
    games.find((g) => g.id === selectedId) ??
    playable.find((g) => g.headers.Result === "*") ??
    playable[0] ??
    null;
  const live = useLiveGameTree(game);

  // Pin the default game so later updates can't switch boards.
  useEffect(() => {
    if (!selectedId && game) setSelectedId(game.id);
  }, [selectedId, game]);

  const changeRound = (roundId: string) => {
    const next = rounds.find((r) => r.id === roundId);
    if (!next) return;
    setSelectedId(null);
    setRound(next);
  };

  const gameList = (
    <BroadcastGameList games={games} selectedId={game?.id} onSelect={setSelectedId} />
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: { xs: "auto", md: "100vh" } }}>
      <Stack
        direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap"
        sx={{ p: 1, borderBottom: 1, borderColor: "divider" }}
      >
        <Button size="small" startIcon={<ArrowBackIcon />} onClick={onBack}>Broadcasts</Button>
        <Typography sx={{ fontSize: 14, fontWeight: 600, flex: 1 }}>{entry.tour.name}</Typography>
        <Select
          size="small" value={round.id} onChange={(e) => changeRound(e.target.value)}
          inputProps={{ "aria-label": "Round" }}
        >
          {rounds.map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
        </Select>
        <Chip size="small" label={STATUS_LABELS[status]} color={status === "live" ? "success" : "default"} />
      </Stack>
      {error && <Alert severity="warning">{error}</Alert>}
      {game && live ? (
        <BroadcastGameView key={game.id} game={game} live={live}>{gameList}</BroadcastGameView>
      ) : status === "connecting" ? (
        <CircularProgress sx={{ m: 4, alignSelf: "center" }} />
      ) : (
        gameList
      )}
    </Box>
  );
}
