import {
  Alert, Box, Button, Card, CardActionArea, CardContent, Chip, CircularProgress, Stack, Typography,
} from "@mui/material";
import { Refresh as RefreshIcon } from "@mui/icons-material";
import { useBroadcasts } from "@/hooks/useBroadcasts";
import { BroadcastEntry } from "@/libs/lichess/broadcast";

interface BroadcastListProps {
  onSelect: (entry: BroadcastEntry) => void;
}

function BroadcastCard({ entry, onSelect }: { entry: BroadcastEntry } & BroadcastListProps) {
  const { tour, round } = entry;
  const details = [tour.info?.format, tour.info?.tc, tour.info?.location].filter(Boolean).join(" · ");

  return (
    <Card variant="outlined">
      <CardActionArea onClick={() => onSelect(entry)} sx={{ height: "100%" }}>
        <CardContent>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            {round.ongoing && <Chip label="LIVE" color="error" size="small" />}
            <Typography variant="caption" color="text.secondary">
              {round.name}
              {!round.ongoing && round.startsAt && ` · ${new Date(round.startsAt).toLocaleString()}`}
            </Typography>
          </Stack>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{tour.name}</Typography>
          {details && (
            <Typography variant="caption" color="text.secondary">{details}</Typography>
          )}
          {tour.info?.players && (
            <Typography variant="caption" component="div">{tour.info.players}</Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

function BroadcastSection({
  title, entries, onSelect,
}: { title: string; entries: BroadcastEntry[] } & BroadcastListProps) {
  if (entries.length === 0) return null;
  return (
    <Box component="section" aria-label={title}>
      <Typography variant="h6" sx={{ mb: 1 }}>{title}</Typography>
      <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {entries.map((entry) => (
          <BroadcastCard key={entry.tour.id} entry={entry} onSelect={onSelect} />
        ))}
      </Box>
    </Box>
  );
}

export default function BroadcastList({ onSelect }: BroadcastListProps) {
  const { active, upcoming, past, nextPage, loading, error, refresh, loadMore } = useBroadcasts();

  return (
    <Stack spacing={3} sx={{ p: { xs: 2, md: 3 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" component="h1" fontWeight={700}>Chess Broadcasts</Typography>
        <Button startIcon={<RefreshIcon />} onClick={refresh} disabled={loading} size="small">
          Refresh
        </Button>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      <BroadcastSection title="Live now" entries={active.filter((e) => e.round.ongoing)} onSelect={onSelect} />
      <BroadcastSection title="In progress" entries={active.filter((e) => !e.round.ongoing)} onSelect={onSelect} />
      <BroadcastSection title="Upcoming" entries={upcoming} onSelect={onSelect} />
      <BroadcastSection title="Past" entries={past} onSelect={onSelect} />
      {loading && <CircularProgress sx={{ alignSelf: "center" }} />}
      {!loading && nextPage && <Button onClick={loadMore}>Load more</Button>}
    </Stack>
  );
}
