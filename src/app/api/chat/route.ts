import { createUIMessageStreamResponse } from "ai";
import { toAISdkStream } from "@mastra/ai-sdk";
import { resetAgineMcpClient } from "@/mastra/mcp/agineClient";
import { createChessAgineAgent } from "@/mastra/agents";
import { RequestContext } from "@mastra/core/request-context";
import {
  BYO_ANTHROPIC_MODELS,
  BYO_GEMINI_MODELS,
  BYO_OPENROUTER_MODELS,
  BYO_MODELS,
} from "@/libs/agine/modelConstants";
import { sanitizeTrailingAssistantMessage } from "@/libs/agine/sanitizeMessages";

export const maxDuration = 200;

const MAX_AGENT_STEPS = 15;
const MAX_KNOWLEDGE_BYTES = 600 * 1024;
const MAX_BOARD_CONTEXT_BYTES = 24 * 1024;

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { messages, apiSettings, knowledgeContext, boardContext, panelMode, tokens } =
    await req.json();

  if (typeof apiSettings?.model !== "string" || !apiSettings.model.trim()) {
    return Response.json(
      { error: "API settings are required (model)" },
      { status: 400 }
    );
  }

  const selectedModel = apiSettings.model.replace(/^"|"$/g, "");

  if (!BYO_MODELS.includes(selectedModel)) {
    return Response.json(
      {
        error: "Select a model that uses your own OpenRouter, Anthropic, or Google Gemini API key.",
      },
      { status: 400 }
    );
  }

  const lichessToken =
    typeof tokens?.lichessToken === "string" && tokens.lichessToken.trim()
      ? tokens.lichessToken.trim()
      : undefined;

  const chessboardmagicToken =
    typeof tokens?.chessboardmagicToken === "string" &&
    tokens.chessboardmagicToken.trim()
      ? tokens.chessboardmagicToken.trim()
      : undefined;

  const dojoToken =
    typeof tokens?.dojoToken === "string" &&
    tokens.dojoToken.trim()
      ? tokens.dojoToken.trim()
      : undefined;    

  const personalOpenRouterKey =
    typeof tokens?.openrouterToken === "string" &&
    tokens.openrouterToken.trim()
      ? tokens.openrouterToken.trim()
      : undefined;

  const personalAnthropicKey =
    typeof tokens?.anthropicToken === "string" && tokens.anthropicToken.trim()
      ? tokens.anthropicToken.trim()
      : undefined;

  const personalGeminiKey =
    typeof tokens?.geminiToken === "string" && tokens.geminiToken.trim()
      ? tokens.geminiToken.trim()
      : undefined;


  if (BYO_ANTHROPIC_MODELS.includes(selectedModel) && !personalAnthropicKey) {
    return Response.json(
      {
        error:
          `The model "${selectedModel}" requires your own Anthropic API key. ` +
          "Please add it in Model Settings → Anthropic API Key.",
      },
      { status: 400 }
    );
  }

  if (BYO_GEMINI_MODELS.includes(selectedModel) && !personalGeminiKey) {
    return Response.json(
      {
        error:
          `The model "${selectedModel}" requires your own Google Gemini API key. ` +
          "Please add it in Model Settings → Google Gemini API Key.",
      },
      { status: 400 }
    );
  }

  if (BYO_OPENROUTER_MODELS.includes(selectedModel) && !personalOpenRouterKey) {
    return Response.json(
      {
        error:
          `The model "${selectedModel}" requires your own OpenRouter API key. ` +
          "Please add it in Model Settings → OpenRouter API Key.",
      },
      { status: 400 }
    );
  }

  if (knowledgeContext) {
    const contextBytes = new TextEncoder().encode(knowledgeContext).length;
    if (contextBytes > MAX_KNOWLEDGE_BYTES) {
      return Response.json(
        { error: "Knowledge context exceeds the maximum allowed size." },
        { status: 400 }
      );
    }
  }

  const resolvedModel = selectedModel;
  const requestContext = new RequestContext();
  requestContext.set("model", resolvedModel);
  requestContext.set("resolvedModel", resolvedModel);
  if (personalOpenRouterKey) {
    requestContext.set("personalOpenRouterKey", personalOpenRouterKey);
  }
  if (personalAnthropicKey) {
    requestContext.set("personalAnthropicKey", personalAnthropicKey);
  }
  if (personalGeminiKey) {
    requestContext.set("personalGeminiKey", personalGeminiKey);
  }
  const systemParts: string[] = [];

  if (knowledgeContext) {
    systemParts.push(
      "## Chess Knowledge Cards",
      "The user has provided the following reference material. Use it to inform your responses where relevant.",
      "",
      knowledgeContext
    );
  }

  if (typeof boardContext === "string" && boardContext.trim()) {
    const trimmedBoardContext =
      new TextEncoder().encode(boardContext).length > MAX_BOARD_CONTEXT_BYTES
        ? boardContext.slice(0, MAX_BOARD_CONTEXT_BYTES) + "\n…(truncated)"
        : boardContext;

    systemParts.push(
      "## Live Board Context",
      "The user is looking at this exact chess position/game right now in the analysis panel. " +
        "Use it directly to answer — you generally don't need to call chess tools for information already given here.",
      "",
      trimmedBoardContext
    );
  }

  const augmentedMessages =
    systemParts.length > 0
      ? [{ role: "system" as const, content: systemParts.join("\n") }, ...messages]
      : messages;

  const sanitizedMessages = sanitizeTrailingAssistantMessage(augmentedMessages);

  const agent = await createChessAgineAgent(
    { lichessToken, chessboardmagicToken, dojoToken },
    panelMode === true ? "panel" : "full"
  );

  try {
    const stream = await agent.stream(sanitizedMessages, {
      requestContext,
      maxSteps: MAX_AGENT_STEPS,
    });


    return createUIMessageStreamResponse({
      stream: toAISdkStream(stream, { from: "agent" }) as any,
    });
  } catch (err: any) {
    const isMcpError =
      err?.name === "McpError" ||
      /^MCP (connection|protocol|transport) error/i.test(err?.message ?? "");

    if (isMcpError) {
      resetAgineMcpClient();
    }

    throw err;
  }
}