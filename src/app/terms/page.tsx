"use client";
import { usePageReady } from "@/hooks/usePageReady";
import { Box, Container, Typography, Paper, Stack, Divider, useTheme, alpha } from "@mui/material";
import GavelIcon from "@mui/icons-material/Gavel";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: `By accessing or using ChessAgine ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service. ChessAgine reserves the right to update these terms at any time. Continued use of the Service after changes constitutes acceptance of the updated terms.`,
  },
  {
    title: "2. Description of Service",
    body: `ChessAgine is a free chess side project made for fun and maintained by jalpp. It is not a company or professional coaching service. The Service provides tools including engine analysis (Stockfish), neural network evaluation (Leela Chess Zero, Maia), large language model integrations, puzzle solving, game review, and bot play functionality, for educational and entertainment purposes.`,
  },
  {
    title: "3. Guest Access and Local Data",
    body: `No ChessAgine account, email address, or sign-in is required. Settings, saved games, Knowledge Cards, and API keys are stored in your browser and are not synced to an account or across devices. Anyone with access to your browser profile may be able to access this local data. You can remove it through the app or your browser's storage settings.`,
  },
  {
    title: "4. Acceptable Use",
    body: `You agree not to use the Service for any unlawful purpose or in a way that could harm ChessAgine, its maintainer, or other users. Prohibited activities include attempting to abuse or disrupt the Service's APIs, uploading malicious content, or circumventing applicable rate limits or access controls.`,
  },
  {
    title: "5. API Keys and Third-Party Services",
    body: `Agine Chat requires an API key from a supported provider such as OpenRouter, Anthropic, or Google Gemini. Keys are saved in your browser and sent to the ChessAgine app server with chat requests so it can forward them to the selected provider. ChessAgine does not intentionally save your key or chat history. Your provider's terms and privacy policy apply, and you are responsible for key security and any provider charges.`,
  },
  {
    title: "6. Intellectual Property",
    body: `ChessAgine is free software released under the GNU Affero General Public License v3.0 (AGPL-3.0). You are free to use, copy, modify, and distribute the source code in accordance with that license. The ChessAgine name and logo remain the property of the ChessAgine project. Chess content from Lichess is used under their respective open licenses.`,
  },
  {
    title: "7. Disclaimer of Warranties",
    body: `The Service is provided "as is" without warranty of any kind, express or implied. ChessAgine does not warrant that the Service will be uninterrupted, error-free, or free of harmful components. Chess analysis results are provided for informational purposes only and should not be relied upon for competitive or commercial purposes.`,
  },
  {
    title: "8. Limitation of Liability",
    body: `To the maximum extent permitted by applicable law, ChessAgine and its contributors shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or related to your use of the Service, even if advised of the possibility of such damages.`,
  },
  {
    title: "9. Agine Chat — AI Chess Assistant",
    body: `Agine Chat is provided for chess education and entertainment purposes only. AI responses may be inaccurate or incomplete and should not be treated as authoritative chess, legal, or other professional advice. Chat prompts and your API key are sent through the ChessAgine app server to your selected AI provider, whose terms and privacy policy govern their processing. ChessAgine does not save chat history. You are responsible for your use of AI output and for provider charges.`,
  },
  {
    title: "10. Contact",
    body: `If you have questions about these Terms of Service, please reach out to us via our Discord community`,
  },
];

export default function TermsPage() {
  usePageReady();
  const theme = useTheme();
  const primary = theme.palette.primary.main;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: { xs: 4, md: 7 } }}>
      <Container maxWidth="md">
        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1.5 }}>
          <Box sx={{
            width: 44, height: 44, borderRadius: 2,
            bgcolor: alpha(primary, 0.1), display: "flex",
            alignItems: "center", justifyContent: "center", color: primary,
          }}>
            <GavelIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.15, fontSize: { xs: "1.6rem", md: "2rem" } }}>
              Terms of Service
            </Typography>
            <Typography variant="caption" sx={{ color: "text.disabled" }}>
              Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
            </Typography>
          </Box>
        </Stack>

        <Typography variant="body2" sx={{ color: "text.secondary", mb: 4, ml: 7, lineHeight: 1.65 }}>
          Please read these terms carefully before using ChessAgine. They govern your use of the platform.
        </Typography>

        <Divider sx={{ mb: 4 }} />

        <Stack spacing={3}>
          {sections.map((s) => (
            <Paper key={s.title} elevation={0} sx={{
              p: 3, borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              bgcolor: "background.paper",
            }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1, color: primary, fontSize: "0.95rem" }}>
                {s.title}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.75, fontSize: "0.87rem" }}>
                {s.body}
              </Typography>
            </Paper>
          ))}
        </Stack>

        <Box sx={{ mt: 5, p: 2.5, borderRadius: 2, bgcolor: alpha(primary, 0.06), border: `1px solid ${alpha(primary, 0.15)}`, textAlign: "center" }}>
          <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.82rem" }}>
            Questions? Join our{" "}
            <Typography component="a" href="https://discord.gg/bCPwe6XWcH" target="_blank" rel="noopener noreferrer"
              sx={{ color: primary, fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
              Discord community
            </Typography>
            {" "}and we&apos;ll be happy to help.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}