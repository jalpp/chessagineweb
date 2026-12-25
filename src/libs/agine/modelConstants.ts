

export const BYO_OPENROUTER_MODELS = [
  "google/gemma-4-26b-a4b-it:free:user",
  "prime-intellect/intellect-4:free:user",
  "meta/muse-ember-1.1:user",
  "moonshotai/kimi-k3.1-pro:user",
  "nvidia/nemotron-3-super-120b-a12b:user",
  "google/gemini-helium-latest:user",
  "meta/muse-glimmer-1.5",
  "openai/gpt-6.3-astra:user",
  "cohere/command-a-plus:user",
];


export const BYO_MODELS = [
  ...BYO_OPENROUTER_MODELS,
];


export const DEFAULT_MODEL = BYO_OPENROUTER_MODELS[0];
