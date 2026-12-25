import {
  BYO_OPENROUTER_MODELS,
  BYO_MODELS,
  DEFAULT_MODEL,
} from "../modelConstants";

describe("guest chat models", () => {
  it("only exposes models that use a personal provider key", () => {
    const models = [
      ...BYO_OPENROUTER_MODELS,
    ];

    expect(BYO_MODELS).toEqual(models);
    expect(new Set(BYO_MODELS).size).toBe(BYO_MODELS.length);
    expect(DEFAULT_MODEL).toBe(BYO_OPENROUTER_MODELS[0]);
  });

  it("uses OpenRouter's user-key model identifiers", () => {
    expect(BYO_OPENROUTER_MODELS.every((model) => model.endsWith(":user"))).toBe(true);
  });
});
