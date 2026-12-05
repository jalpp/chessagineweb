"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Alert,
  Card,
  CardContent,
  Chip,
  Divider,
} from "@mui/material";
import {
  Save as SaveIcon,
  VpnKey as VpnKeyIcon,
} from "@mui/icons-material";
import { useLocalStorage } from "usehooks-ts";
import { PROVIDERS } from "@/libs/docs/helper";
import {
  BYO_ANTHROPIC_MODELS,
  BYO_GEMINI_MODELS,
  BYO_OPENROUTER_MODELS,
  BYO_MODELS,
  DEFAULT_MODEL,
} from "@/libs/agine/modelConstants";
import IntegrationSettings from "./IntegrationSetting";
import { useSettings } from "@/context/SettingContext";

function getByoKeyLabel(model: string): string | null {
  if (BYO_ANTHROPIC_MODELS.includes(model)) return "Anthropic Key";
  if (BYO_GEMINI_MODELS.includes(model)) return "Gemini Key";
  if (BYO_OPENROUTER_MODELS.includes(model)) return "OpenRouter Key";
  return null;
}

const ModelSetting: React.FC = () => {
  const { selectedModel: savedModel, saveSettings } = useSettings();
  const setSavedModel = useCallback(
    (model: string) => saveSettings({ selected_model: model }),
    [saveSettings],
  );
  const [anthropicToken] = useLocalStorage<string>("anthropic-token", "");
  const [geminiToken] = useLocalStorage<string>("gemini-token", "");
  const [openrouterToken] = useLocalStorage<string>("openrouter-token", "");

  const [tempModel, setTempModel] = useState<string>(savedModel);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [validationError, setValidationError] = useState("");


  useEffect(() => {
    if (validationError) {
      const t = setTimeout(() => setValidationError(""), 5000);
      return () => clearTimeout(t);
    }
  }, [validationError]);

  useEffect(() => {
    if (saveSuccess) {
      const t = setTimeout(() => setSaveSuccess(false), 3000);
      return () => clearTimeout(t);
    }
  }, [saveSuccess]);

  const allModels = Object.entries(PROVIDERS).flatMap(([providerKey, config]) =>
    config.models.map((model) => ({ provider: providerKey, providerName: config.name, model }))
  );

  const isByoKeyConfigured = (model: string): boolean => {
    if (BYO_ANTHROPIC_MODELS.includes(model)) return !!anthropicToken;
    if (BYO_GEMINI_MODELS.includes(model)) return !!geminiToken;
    if (BYO_OPENROUTER_MODELS.includes(model)) return !!openrouterToken;
    return false;
  };

  const handleSave = () => {
    if (!tempModel) {
      setValidationError("Please select a model");
      return;
    }


    if (BYO_MODELS.includes(tempModel) && !isByoKeyConfigured(tempModel)) {
      setValidationError(
        `This model requires your own ${getByoKeyLabel(tempModel)}. Add it in the API Integrations section below.`
      );
      return;
    }

    setSavedModel(tempModel);
    setValidationError("");
    setSaveSuccess(true);
  };

  const handleReset = () => {
    setTempModel(DEFAULT_MODEL);
    setValidationError("");
  };

  useEffect(() => {
    if (!BYO_MODELS.includes(savedModel)) {
      setSavedModel(DEFAULT_MODEL);
    }
  }, [savedModel, setSavedModel]);

  useEffect(() => {
    setTempModel(BYO_MODELS.includes(savedModel) ? savedModel : DEFAULT_MODEL);
  }, [savedModel]);

  if (!BYO_MODELS.includes(tempModel)) {
    return <Alert severity="info">Select an AI model and add its API key below.</Alert>;
  }

  const selectedEntry = allModels.find((m) => m.model === tempModel);
  const isSelectedByo = BYO_MODELS.includes(tempModel);
  const selectedByoKeyLabel = getByoKeyLabel(tempModel);
  const selectedByoKeyConfigured = isSelectedByo && isByoKeyConfigured(tempModel);

  return (
    <Box>
      {validationError && (
        <Alert severity="error" sx={{ mb: 3 }}>{validationError}</Alert>
      )}

      <Alert severity="info" sx={{ mb: 3 }}>
        ChessAgine is free to use. Agine Chat requires your own API key from OpenRouter, Anthropic,
        or Google Gemini; your provider may charge for usage.
      </Alert>

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Typography variant="h6">Model Selection</Typography>
            {selectedEntry && (
              <Chip size="small" label={selectedEntry.providerName} variant="outlined" />
            )}
            {isSelectedByo && (
              <Chip
                size="small"
                label={selectedByoKeyConfigured ? "Key Set ✓" : "Needs Key"}
                color={selectedByoKeyConfigured ? "success" : "warning"}
                icon={<VpnKeyIcon />}
                variant="outlined"
              />
            )}
          </Box>

          <FormControl fullWidth>
            <InputLabel>AI Model</InputLabel>
            <Select
              value={tempModel}
              label="AI Model"
              onChange={(e) => setTempModel(e.target.value)}
              MenuProps={{ PaperProps: { sx: { maxHeight: 400 } } }}
              renderValue={(value) => {
                const isByo = BYO_MODELS.includes(value);
                return (
                  <Box display="flex" alignItems="center" gap={1}>
                    {isByo && <VpnKeyIcon fontSize="small" color="action" />}
                    <Typography variant="body2">{value}</Typography>
                  </Box>
                );
              }}
            >
              {Object.entries(PROVIDERS).map(([providerKey, config]) => [
                <MenuItem key={`header-${providerKey}`} disabled sx={{ opacity: "1 !important" }}>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, textTransform: "uppercase", opacity: 0.5 }}
                  >
                    {config.name}
                  </Typography>
                </MenuItem>,

                ...config.models.map((model) => {
                  const isByo = BYO_MODELS.includes(model);
                  const byoKeyLabel = getByoKeyLabel(model);
                  const byoConfigured = isByo && isByoKeyConfigured(model);

                  return (
                    <MenuItem
                      key={model}
                      value={model}
                      sx={{ pl: 3 }}
                    >
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                        width="100%"
                        gap={1}
                      >
                        <Typography variant="body2">{model}</Typography>

                        {isByo && (
                          <Chip
                            size="small"
                            label={byoConfigured ? `${byoKeyLabel} ✓` : byoKeyLabel ?? "BYO Key"}
                            icon={<VpnKeyIcon />}
                            color={byoConfigured ? "success" : "default"}
                            variant="outlined"
                            sx={{ fontSize: "0.62rem", height: 20 }}
                          />
                        )}
                      </Box>
                    </MenuItem>
                  );
                }),
              ])}
            </Select>
          </FormControl>

          <Typography variant="caption" sx={{ mt: 1, display: "block", fontStyle: "italic" }}>
            {selectedByoKeyConfigured
              ? `Using your own ${selectedByoKeyLabel} API key. Provider charges may apply.`
              : `Add your ${selectedByoKeyLabel} API key in API Integrations below to use this model.`}
          </Typography>
        </CardContent>
      </Card>

      {saveSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Model saved successfully!
        </Alert>
      )}

      <Box display="flex" gap={2} justifyContent="flex-end">
        <Button variant="outlined" onClick={handleReset}>
          Reset
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={!tempModel}
        >
          Save
        </Button>
      </Box>

      <Divider sx={{ my: 4 }} />
      <IntegrationSettings />
    </Box>
  );
};

export default ModelSetting;