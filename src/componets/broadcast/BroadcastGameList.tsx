import { Chip, List, ListItemButton, ListItemText, Typography } from "@mui/material";
import { BroadcastGame } from "@/libs/lichess/broadcast";
import { getResultColor } from "@/libs/game/pgn";

interface BroadcastGameListProps {
  games: BroadcastGame[];
  selectedId?: string;
  onSelect: (gameId: string) => void;
}

function playerLabel(headers: Record<string, string>, color: "White" | "Black"): string {
  return [headers[`${color}Title`], headers[color] || "TBD", headers[`${color}Elo`]]
    .filter(Boolean)
    .join(" ");
}

export default function BroadcastGameList({ games, selectedId, onSelect }: BroadcastGameListProps) {
  if (games.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ p: 1.5 }}>
        No games in this round yet.
      </Typography>
    );
  }

  return (
    <List dense disablePadding>
      {games.map(({ id, headers, supported }) => {
        const result = headers.Result || "*";
        return (
          <ListItemButton
            key={id}
            selected={id === selectedId}
            disabled={!supported}
            onClick={() => onSelect(id)}
          >
            <ListItemText
              primary={playerLabel(headers, "White")}
              secondary={playerLabel(headers, "Black")}
              slotProps={{
                primary: { sx: { fontSize: 12 } },
                secondary: { sx: { fontSize: 12, color: "text.primary" } },
              }}
            />
            <Chip
              size="small"
              label={!supported ? `${headers.Variant} not supported` : result === "*" ? "Ongoing" : result}
              color={supported ? getResultColor(result) : "default"}
            />
          </ListItemButton>
        );
      })}
    </List>
  );
}
