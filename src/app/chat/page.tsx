"use client";
import { usePageReady } from "@/hooks/usePageReady";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk";
import { generateId } from "ai";
import type { AttachmentAdapter } from "@assistant-ui/core";
import { Thread } from "@/components/thread";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useTheme } from "@/context/ThemeContext";
import { chatThemeVars } from "@/libs/setting/helper";
import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Tooltip,
  Button,
  Typography,
  Box,
  Badge,
  Alert,
} from "@mui/material";
import {
  Settings as SettingsIcon,
  Close as CloseIcon,
  Psychology as BrainIcon,
} from "@mui/icons-material";
import ModelSetting from "@/componets/tabs/ModelSetting";
import { DisplayChessboardToolUI } from "@/componets/uitools/DisplayChessBoard";
import { LoadGameToolUI } from "@/componets/uitools/LoadGameUi";
import KnowledgePanel from "@/componets/tabs/KnowledgePanel";
import { KnowledgeProvider, useKnowledge } from "@/context/KnowledgeContext";
import { useLocalStorage } from "usehooks-ts";
import { LoadPuzzleToolUI } from "@/componets/uitools/LoadPuzzleUi";
import { ThreadSidebar, MobileThreadDrawer } from "@/components/threadSidebar";
import { DEFAULT_MODEL, BYO_ANTHROPIC_MODELS, BYO_GEMINI_MODELS, BYO_OPENROUTER_MODELS } from "@/libs/agine/modelConstants";


const MAX_ATTACHMENT_BYTES = 1 * 1024 * 1024; 
const ALLOWED_MIME_TYPES = new Set(["text/plain", "text/markdown"]);
const ALLOWED_EXTENSIONS = /\.(md|txt)$/i;

const chessAttachmentAdapter: AttachmentAdapter = {
  accept: ".md,.txt,text/plain,text/markdown",
  async add({ file }) {
    if (!ALLOWED_MIME_TYPES.has(file.type) && !ALLOWED_EXTENSIONS.test(file.name)) {
      throw new Error(
        `Only .md and .txt files are supported. "${file.name}" is not allowed.`,
      );
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      throw new Error(
        `File "${file.name}" exceeds the 5 MB limit (${(file.size / 1024 / 1024).toFixed(1)} MB).`,
      );
    }
    return {
      id: generateId(),
      type: "file" as const,
      name: file.name,
      file,
      contentType: file.type || "text/plain",
      content: [],
      status: { type: "requires-action" as const, reason: "composer-send" as const },
    };
  },
  async send(attachment) {
    const text = await attachment.file.text();
    return {
      ...attachment,
      status: { type: "complete" as const },
      content: [
        {
          type: "file" as const,
          mimeType: attachment.contentType ?? "text/plain",
          filename: attachment.name,
          data: `data:${attachment.contentType ?? "text/plain"};base64,${btoa(unescape(encodeURIComponent(text)))}`,
        },
      ],
    };
  },
  async remove() {
  },
};

function ChatPageInner() {
  const { currentTheme } = useTheme();
  const [modelDialogOpen, setModelDialogOpen] = useState(false);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  const [savedModel] = useLocalStorage<string>(
      "selected-model",
      DEFAULT_MODEL,
    );
 
  const [lichessToken] = useLocalStorage<string>("lichess-token", "");
  const [chessboardmagicToken] = useLocalStorage<string>("chessboardmagic-token", "");
  const [dojoToken] = useLocalStorage<string>("chessdojo-token", "");
  const [openrouterToken] = useLocalStorage<string>("openrouter-token", "");
  const [anthropicToken] = useLocalStorage<string>("anthropic-token", "");
  const [geminiToken] = useLocalStorage<string>("gemini-token", "");
  const hasSelectedModelKey =
    (BYO_ANTHROPIC_MODELS.includes(savedModel) && !!anthropicToken) ||
    (BYO_GEMINI_MODELS.includes(savedModel) && !!geminiToken) ||
    (BYO_OPENROUTER_MODELS.includes(savedModel) && !!openrouterToken);
 
  const { buildKnowledgeContext, selectedIds } = useKnowledge();
 
  const runtime = useChatRuntime({
    transport: new AssistantChatTransport({
      api: "/api/chat",
      body: async () => {
        const model = savedModel || DEFAULT_MODEL;
 
        const knowledgeContext = buildKnowledgeContext();
 
        const tokens = {
          ...(lichessToken ? { lichessToken } : {}),
          ...(chessboardmagicToken ? { chessboardmagicToken } : {}),
          ...(dojoToken ? { dojoToken } : {}),
          ...(openrouterToken ? { openrouterToken } : {}),
          ...(anthropicToken ? { anthropicToken } : {}),
          ...(geminiToken ? { geminiToken } : {}),
        };
 
        return {
          apiSettings: { model },
          ...(knowledgeContext ? { knowledgeContext } : {}),
          ...(Object.keys(tokens).length > 0 ? { tokens } : {}),
        };
      },
    }),
    adapters: {
      attachments: chessAttachmentAdapter,
    },
  });
 
  const vars = chatThemeVars[currentTheme];
 
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <DisplayChessboardToolUI />
      <LoadGameToolUI />
      <LoadPuzzleToolUI/>
 
      <TooltipProvider>
        <div style={vars} className="h-screen flex flex-col overflow-hidden">
 
          {/* ── Top header bar ── */}
          <Box
            display="flex"
            alignItems="center"
            sx={{
              borderBottom: "1px solid",
              borderColor: "divider",
              minHeight: 40,
              px: 1,
              gap: 1,
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>
              Guest chat · using your own API key
            </Typography>
 
            <Tooltip title="Chess Knowledge Cards">
              <IconButton
                onClick={() => setKnowledgeOpen(true)}
                size="small"
                sx={{ flexShrink: 0 }}
              >
                <Badge
                  badgeContent={selectedIds.size}
                  color="primary"
                  max={99}
                  invisible={selectedIds.size === 0}
                >
                  <BrainIcon fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>
 
            {/* Thread drawer — shown on mobile where sidebar is hidden */}
            <Box sx={{ display: { xs: "flex", md: "none" } }}>
              <MobileThreadDrawer />
            </Box>
 
            <Tooltip title="Model Settings">
              <IconButton
                onClick={() => setModelDialogOpen(true)}
                size="small"
                sx={{ flexShrink: 0 }}
              >
                <SettingsIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
 
          
          {!hasSelectedModelKey && (
            <Alert
              severity="info"
              sx={{ borderRadius: 0, py: 0.5 }}
              action={
                <Button color="inherit" size="small" onClick={() => setModelDialogOpen(true)}>
                  Add API key
                </Button>
              }
            >
              Add an API key for the selected model in Model Settings before chatting.
            </Alert>
          )}
          {/* Main area: sidebar left + thread right */}
          <Box sx={{ flex: 1, display: "grid", gridTemplateColumns: { xs: "1fr", md: "200px 1fr" }, overflow: "hidden", minHeight: 0 }}>
            {/* Thread sidebar — desktop only */}
            <Box sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", overflow: "hidden" }}>
              <ThreadSidebar />
            </Box>
            {/* Chat thread */}
            <Box sx={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <Thread />
            </Box>
          </Box>
 
          <Dialog
            open={modelDialogOpen}
            onClose={() => setModelDialogOpen(false)}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              Model Settings
              <IconButton
                onClick={() => setModelDialogOpen(false)}
                size="small"
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent>
 
              <ModelSetting />
            </DialogContent>
          </Dialog>
 
          <KnowledgePanel
            open={knowledgeOpen}
            onClose={() => setKnowledgeOpen(false)}
          />
        </div>
      </TooltipProvider>
    </AssistantRuntimeProvider>
  );
}
 
export default function ChatPage() {
  usePageReady();
  return (
    <KnowledgeProvider>
      <ChatPageInner />
    </KnowledgeProvider>
  );
}