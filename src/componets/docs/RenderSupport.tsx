"use client";

import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
} from "@mui/material";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

const BUY_ME_A_COFFEE_URL = "https://buymeacoffee.com/chessaginedev";

export default function RenderSupport() {
  return (
    <Box>
      <Typography
        variant="h4"
        gutterBottom
        fontWeight={700}
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
      >
        <AttachMoneyIcon />
        Support ChessAgine
      </Typography>

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom fontWeight={600}>
            Help keep the project growing
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            ChessAgine is a free side project made for fun and maintained in my spare time.
            Support helps cover hosting and development costs and makes it possible to keep
            improving the chess tools.
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<AttachMoneyIcon />}
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buy Me a Coffee
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
