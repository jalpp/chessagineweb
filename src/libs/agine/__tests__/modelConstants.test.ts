import {
  BYO_ANTHROPIC_MODELS,
  BYO_GEMINI_MODELS,
  BYO_OPENROUTER_MODELS,
  BYO_MODELS,
  DEFAULT_MODEL,
} from "../modelConstants";

describe("guest chat models", () => {
  it("only exposes models that use a personal provider key", () => {
    const models = [
      ...BYO_ANTHROPIC_MODELS,
      ...BYO_GEMINI_MODELS,
      ...BYO_OPENROUTER_MODELS,
    ];

    expect(BYO_MODELS).toEqual(models);
    expect(new Set(BYO_MODELS).size).toBe(BYO_MODELS.length);
    expect(DEFAULT_MODEL).toBe(BYO_OPENROUTER_MODELS[0]);
  });

  it("uses the current Anthropic and Gemini model lists", () => {
    expect(BYO_ANTHROPIC_MODELS).toEqual([
      "claude-opus-4-8",
      "claude-sonnet-5",
      "claude-haiku-4-5-20251001",
    ]);
    expect(BYO_GEMINI_MODELS).toEqual([
      "gemini-3.1-pro-preview",
      "gemini-3.6-flash",
      "gemini-3.5-flash-lite",
    ]);
  });

  it("uses OpenRouter's user-key model identifiers", () => {
    expect(BYO_OPENROUTER_MODELS.every((model) => model.endsWith(":user"))).toBe(true);
  });
});
