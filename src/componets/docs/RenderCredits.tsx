"use client";

import {
  Box,
  Card,
  CardContent,
  Link,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";

const credits = [
  {
    name: "Lichess",
    url: "https://lichess.org/api",
    description:
      "Open chess platform and APIs used for game and study import, account connections, online play, and opening explorer data.",
  },
  {
    name: "ChessDB",
    url: "https://www.chessdb.cn/cloudbookc_api_en.html",
    description:
      "Community-maintained cloud chess database used for position evaluations, candidate moves, and principal variations.",
  },
  {
    name: "ChessGubbins",
    url: "https://chessgubbins.com/",
    description: "Puzzle API used to provide random chess puzzles.",
  },
  {
    name: "ChessboardMagic",
    url: "https://www.chessboardmagic.com/",
    description:
      "Optional integration for a user's opening repertoires and game history.",
  },
];

const openSourceProjects = [
  {
    name: "Stockfish",
    url: "https://github.com/official-stockfish/Stockfish",
    description: "The Stockfish engine and its developer community.",
  },
  {
    name: "Leela Chess Zero",
    url: "https://github.com/LeelaChessZero/LeelaChessZero",
    description: "The open-source neural network chess engine and its contributors.",
  },
  {
    name: "Maia Chess",
    url: "https://github.com/CSSLab/maia-chess",
    description: "Human-like chess models and the researchers and maintainers behind them.",
  },
];

export default function RenderCredits() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight={700} sx={{ mb: 1 }}>
        Credits &amp; Special Thanks
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        ChessAgine is made possible by the developers, researchers, maintainers,
        and communities behind these services and projects. Please visit their
        sites for their terms, licenses, and attribution details.
      </Typography>

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600}>
            Third-party APIs and services
          </Typography>
          <List disablePadding>
            {credits.map(({ name, url, description }) => (
              <ListItem key={name} disableGutters alignItems="flex-start">
                <ListItemText
                  primary={
                    <Link href={url} target="_blank" rel="noopener noreferrer">
                      {name}
                    </Link>
                  }
                  secondary={description}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" fontWeight={600}>
            Open-source engines and research
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Special thanks to the people and communities who build and maintain
            the chess engines and neural-network projects used in ChessAgine.
          </Typography>
          <List disablePadding>
            {openSourceProjects.map(({ name, url, description }) => (
              <ListItem key={name} disableGutters alignItems="flex-start">
                <ListItemText
                  primary={
                    <Link href={url} target="_blank" rel="noopener noreferrer">
                      {name}
                    </Link>
                  }
                  secondary={description}
                />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
}
