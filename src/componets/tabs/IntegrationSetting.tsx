"use client";
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  IconButton,
  Divider,
  Link,
} from "@mui/material";
import {
  Save as SaveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { useLocalStorage } from "usehooks-ts";
import LichessConnectButton from "@/componets/lichess/LichessConnectButton";

interface TokenFieldProps {
  label: string;
  description: React.ReactNode;
  storageKey: string;
  placeholder?: string;
}

const TokenField: React.FC<TokenFieldProps> = ({
  label,
  description,
  storageKey,
  placeholder = "Paste your token here",
}) => {
  const [savedToken, setSavedToken] = useLocalStorage<string>(storageKey, "");
  const [tempToken, setTempToken] = useState(savedToken);
  const [showToken, setShowToken] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setTempToken(savedToken);
  }, [savedToken]);

  const handleSave = () => {
    setSavedToken(tempToken.trim());
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleClear = () => {
    setTempToken("");
    setSavedToken("");
  };

  const isConfigured = !!savedToken;
  const hasChanges = tempToken.trim() !== savedToken;

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Typography variant="subtitle2" fontWeight={600}>
            {label}
          </Typography>
          {isConfigured && (
            <Chip
              size="small"
              label="Connected"
              color="success"
              icon={<CheckCircleIcon />}
              variant="outlined"
            />
          )}
        </Box>

        <Typography variant="caption" color="text.secondary" display="block" mb={2}>
          {description}
        </Typography>

        {saveSuccess && (
          <Alert severity="success" sx={{ mb: 2, py: 0.5 }}>
            <Typography variant="caption">Token saved successfully!</Typography>
          </Alert>
        )}

        <TextField
          fullWidth
          size="small"
          variant="outlined"
          placeholder={placeholder}
          value={tempToken}
          onChange={(e) => setTempToken(e.target.value)}
          type={showToken ? "text" : "password"}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowToken((v) => !v)}
                  edge="end"
                >
                  {showToken ? (
                    <VisibilityOffIcon fontSize="small" />
                  ) : (
                    <VisibilityIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 1.5 }}
        />

        <Box display="flex" gap={1} justifyContent="flex-end">
          {isConfigured && (
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleClear}
            >
              Clear
            </Button>
          )}
          <Button
            size="small"
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={!hasChanges}
          >
            Save
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

const IntegrationSettings: React.FC<{ lichessOnly?: boolean }> = ({ lichessOnly = false }) => {
  // When lichessOnly=true, render just the Lichess connect button.
  if (lichessOnly) {
    return <LichessConnectButton />;
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        API Integrations
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        API keys are saved in this browser and included with chat requests. ChessAgine forwards
        requests to the provider you select; provider charges and terms apply.
      </Typography>

      <Typography variant="overline" color="text.secondary" display="block" mb={1}>
        Chess Integrations
      </Typography>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <Typography variant="subtitle2" fontWeight={600}>
              Lichess Account
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" display="block" mb={2}>
            Connect your Lichess account so Agine can access your studies and game history.{" "}
            <Link href="https://lichess.org" target="_blank" rel="noopener noreferrer" variant="caption">
              lichess.org
            </Link>
          </Typography>
          <LichessConnectButton />
        </CardContent>
      </Card>

      <Divider sx={{ my: 3 }} />

      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Typography variant="overline" color="text.secondary">
          AI Provider API Keys
        </Typography>
      </Box>

      <Typography variant="body2" color="text.secondary" mb={2}>
        Add a key for the model provider you want to use. Keys stay in local browser storage until
        you clear them, and are sent with chat requests so the selected provider can process them.
      </Typography>

      <TokenField
        label="ChessboardMagic API Token"
        storageKey="chessboardmagic-token"
        placeholder="enter your token"
        description={
          <>
            Connect your{" "}
            <Link
              href="https://www.chessboardmagic.com"
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              ChessboardMagic
            </Link>{" "}
            account so Agine can access your personal opening repertoires and game history.
          </>
        }
      />

      <TokenField
        label="ChessDojo API Token"
        storageKey="chessdojo-token"
        placeholder="enter your token"
        description={
          <>
            Connect your{" "}
            <Link
              href="https://www.chessdojo.club/"
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              ChessDojo
            </Link>{" "}
            account so Agine can access your dojo training program 
          </>
        }
      />

      <TokenField
        label="OpenRouter API Key"
        storageKey="openrouter-token"
        placeholder="sk-or-..."
        description={
          <>
            Provide your own{" "}
            <Link
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              OpenRouter API key
            </Link>{" "}
            to use OpenRouter models, including <em>openai/gpt-5.6-sol</em>.
          </>
        }
      />

      <Divider sx={{ my: 3 }} />

      <Typography variant="overline" color="text.secondary" display="block" mb={1}>
        API Keys by Provider
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        These models use your own provider account. Check that provider's rates before chatting.
      </Typography>

      <TokenField
        label="Anthropic API Key"
        storageKey="anthropic-token"
        placeholder="your own claude key."
        description={
          <>
            Your own{" "}
            <Link
              href="https://console.anthropic.com/settings/keys"
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              Anthropic API key
            </Link>{" "}
            to use <strong>claude-opus-4-8</strong>, <strong>claude-sonnet-5</strong>, and{" "}
            <strong>claude-haiku-4-5</strong> models directly via the Anthropic API.             Requests are forwarded to Anthropic, billed to your account.
          </>
        }
      />

      <TokenField
        label="Google Gemini API Key"
        storageKey="gemini-token"
        placeholder="your own gemini key"
        description={
          <>
            Your own{" "}
            <Link
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
            >
              Google AI Studio API key
            </Link>{" "}
            to use <strong>gemini-3.1-pro</strong>, <strong>gemini-3.6-flash</strong>, and
            other Gemini models directly via the Google AI API. Requests are forwarded to
            Google, billed to your account.
          </>
        }
      />
    </Box>
  );
};

export default IntegrationSettings;