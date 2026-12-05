import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
} from "@mui/material";
import {
  Cloud as CloudIcon,
  Psychology as PsychologyIcon,
  Extension as ExtensionIcon,
  Key as KeyIcon,
} from "@mui/icons-material";

export const renderHeader = () => (
  <>
    <Paper sx={{ p: 4, mb: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom fontWeight={700}>
        Welcome to ChessAgine
      </Typography>
      <Typography variant="h6" color="text.secondary">
        Your AI-powered chess companion, brainstorm chess positions, review games,
        explore openings, and bounce ideas about chess!
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        ChessAgine is a free side project made for fun and maintained by jalpp. No account is
        needed. Agine Chat uses API keys you provide, and your AI provider may charge for usage.
      </Typography>
    </Paper>

    <Box
      display="grid"
      gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }}
      gap={3}
      mb={4}
    >
      <Card variant="outlined">
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <CloudIcon color="primary" />
            <Typography variant="h6" fontWeight={600}>
              Free Chess Tools
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Use all chess features without signing in or paying ChessAgine. Game reviews, settings,
            and Knowledge Cards are saved locally in your browser.
          </Typography>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ borderColor: "primary.main" }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <KeyIcon color="primary" />
            <Typography variant="h6" fontWeight={600}>
              Guest AI Chat
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Choose an OpenRouter, Anthropic, or Google Gemini model and paste your own API key in
            Model Settings. Provider usage and billing are handled by that provider.
          </Typography>
        </CardContent>
      </Card>
    </Box>

    <Card sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom fontWeight={600}>
          What's included
        </Typography>
        <List disablePadding>
          <ListItem disableGutters>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <ExtensionIcon color="success" />
            </ListItemIcon>
            <ListItemText
              primary="All chess tools, free forever"
              secondary="Position analysis, game review, puzzles, play bot, opening explorer. No account needed."
            />
          </ListItem>
          <ListItem disableGutters>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <KeyIcon color="success" />
            </ListItemIcon>
            <ListItemText
              primary="Agine Chat with your own API key"
              secondary="No ChessAgine account is needed. Add a provider key in Model Settings to chat."
            />
          </ListItem>
          <ListItem disableGutters>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PsychologyIcon color="primary" />
            </ListItemIcon>
            <ListItemText
              primary="Choose your own AI provider"
              secondary="Provider rates and terms apply to your use of your API key."
            />
          </ListItem>
          <ListItem disableGutters>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PsychologyIcon color="success" />
            </ListItemIcon>
            <ListItemText
              primary="Browser-local data"
              secondary="Settings, saved games, and Knowledge Cards stay in your browser and are not synced."
            />
          </ListItem>
          <ListItem disableGutters>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <ExtensionIcon color="success" />
            </ListItemIcon>
            <ListItemText
              primary="Open source"
              secondary="ChessAgine is FOSS, with transparent development."
            />
          </ListItem>
        </List>
      </CardContent>
    </Card>
  </>
);