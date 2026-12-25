import {
  BYO_OPENROUTER_MODELS,
} from "../agine/modelConstants";

export interface ProviderConfig {
  name: string;
  models: string[];
  keyPrefix: string;
  website: string;
  docsUrl: string;
  supportsRouting: boolean;
}

export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇺🇸" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪" },
  { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇵🇹" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷" },
  { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", flag: "🇳🇱" },
  { code: "sv", name: "Swedish", nativeName: "Svenska", flag: "🇸🇪" },
  { code: "no", name: "Norwegian", nativeName: "Norsk", flag: "🇳🇴" },
  { code: "da", name: "Danish", nativeName: "Dansk", flag: "🇩🇰" },
  { code: "fi", name: "Finnish", nativeName: "Suomi", flag: "🇫🇮" },
  { code: "pl", name: "Polish", nativeName: "Polski", flag: "🇵🇱" },
  { code: "cs", name: "Czech", nativeName: "Čeština", flag: "🇨🇿" },
  { code: "hu", name: "Hungarian", nativeName: "Magyar", flag: "🇭🇺" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", flag: "🇹🇷" },
  { code: "he", name: "Hebrew", nativeName: "עברית", flag: "🇮🇱" },
  { code: "th", name: "Thai", nativeName: "ไทย", flag: "🇹🇭" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳" },
  {
    code: "id",
    name: "Indonesian",
    nativeName: "Bahasa Indonesia",
    flag: "🇮🇩",
  },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu", flag: "🇲🇾" },
  { code: "tl", name: "Filipino", nativeName: "Filipino", flag: "🇵🇭" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", flag: "🇰🇪" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", flag: "🇺🇦" },
  { code: "bg", name: "Bulgarian", nativeName: "Български", flag: "🇧🇬" },
  { code: "ro", name: "Romanian", nativeName: "Română", flag: "🇷🇴" },
  { code: "hr", name: "Croatian", nativeName: "Hrvatski", flag: "🇭🇷" },
  { code: "sr", name: "Serbian", nativeName: "Српски", flag: "🇷🇸" },
  { code: "sk", name: "Slovak", nativeName: "Slovenčina", flag: "🇸🇰" },
  { code: "sl", name: "Slovenian", nativeName: "Slovenščina", flag: "🇸🇮" },
  { code: "et", name: "Estonian", nativeName: "Eesti", flag: "🇪🇪" },
  { code: "lv", name: "Latvian", nativeName: "Latviešu", flag: "🇱🇻" },
  { code: "lt", name: "Lithuanian", nativeName: "Lietuvių", flag: "🇱🇹" },
];

export const PROVIDERS: Record<string, ProviderConfig> = {
  byoOpenAI: {
    name: "OpenRouter (Your Key)",
    models: BYO_OPENROUTER_MODELS,
    keyPrefix: "sk-or-",
    website: "https://openrouter.ai/keys",
    docsUrl: "https://openrouter.ai/docs",
    supportsRouting: true,
  },
};

export interface FAQItem {
  question: string;
  answer: string;
  category: "general" | "technical" | "cost" | "privacy";
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is ChessAgine and how is it different from a chess coach?",
    answer:
      "ChessAgine is your AI friendly chess buddy, NOT a formal coach. Think of it as a knowledgeable friend who's always available to chat about chess, analyze positions, explain concepts, and help you explore the game. Unlike a structured coaching program, ChessAgine adapts to your curiosity and provides conversational, friendly guidance whenever you need it.",
    category: "general",
  },
  {
    question: "Is ChessAgine suitable for beginners?",
    answer:
      "Absolutely! ChessAgine is designed to be helpful for players of all levels. It can explain basic rules, teach fundamental concepts, suggest beginner-friendly openings, and provide encouragement. The AI adapts its explanations to your level and asks clarifying questions to better understand what you want to learn.",
    category: "general",
  },
  {
    question: "Can ChessAgine help improve my chess rating?",
    answer:
      "While ChessAgine isn't a replacement for structured training or human coaching, it can definitely support your improvement journey. It can help you understand your games, explain tactical patterns, suggest areas to focus on, and provide practice scenarios. Think of it as a study companion that's available 24/7.",
    category: "general",
  },
  {
    question: "How does ChessAgine save my games and settings?",
    answer:
      "Game reviews, settings, puzzle progress, and Knowledge Cards are saved locally in your browser. They are not synced to an account or available on other devices.",
    category: "technical",
  },
  {
    question: "How do I use Agine Chat?",
    answer:
      "Agine Chat uses your own API key. Choose an OpenRouter, Anthropic, or Google Gemini model in Settings and add the matching key. Requests pass through the ChessAgine app server to the provider you choose.",
    category: "technical",
  },
  {
    question: "What are Knowledge Cards?",
    answer:
      "Knowledge Cards let you give ChessAgine reference material about your openings, tactical patterns, endgame techniques, or personal chess insights. They are stored in your browser and can be included in chat context.",
    category: "technical",
  },
  {
    question: "Can ChessAgine make mistakes or give incorrect analysis?",
    answer:
      "Yes, like all AI models, ChessAgine AI agent can make mistakes or occasionally provide incorrect information — this is called 'hallucination'. ChessAgine is just a friendly AI buddy, but with basemodels the cause of this will decrease. It might miscalculate variations, give inaccurate historical facts, or misunderstand complex positions. Always use your own judgment and cross-reference important information.",
    category: "technical",
  },

  {
    question:
      "What external services and integrations does ChessAgine connect to?",
    answer:
      "ChessAgine integrates with several chess services: Stockfish and Maia engines for position analysis and evaluation, Lichess for game import and the masters/Lichess opening explorer (sign in with your Lichess account to enable it), and ChessBoardMagic for board visualization. You can also connect your Lichess studies with an API token to give ChessAgine context about your personal chess knowledge and study history.",
    category: "technical",
  },
  {
    question: "How accurate is ChessAgine's chess analysis?",
    answer:
      "ChessAgine provides conversational chess explanations and integrates with Stockfish for precise move evaluation. Different AI providers and models can produce different results; always verify important analysis. The analysis of positions are not GM level, and this is intentional chessAgine is a chess friend",
    category: "technical",
  },
  {
    question: "Do different AI models give different quality results?",
    answer:
      "Absolutely. Different AI providers and models can vary in accuracy, reasoning style, and context limits. Choose a provider and model that fit your needs, and verify important analysis.",
    category: "technical",
  },
  {
    question: "Can ChessAgine analyze games from Lichess?",
    answer:
      "Yes! You can paste PGN games from any platform and ChessAgine can analyze them. With the Lichess integration you can also explore opening databases and get additional context for your games.",
    category: "technical",
  },
  {
    question: "Does using Agine Chat cost anything?",
    answer:
      "Yes and no, you would need to use your own OpenRouter API key to use the models, or you can support the developer with buy me a coffee donation if you care to support the developer",
    category: "cost",
  },

  {
    question: "Can I use ChessAgine without paying ChessAgine?",
    answer:
      "Yes. ChessAgine is a free side project with no account or ChessAgine subscription required. Chat needs an API key from your chosen provider, and that provider may charge you for its service.",
    category: "cost",
  },

  {
    question: "Is my chess data and conversation history private?",
    answer:
      "Chat requests are processed by ChessAgine's app server and sent to the AI provider selected for the model. ChessAgine does not save chat history, but the provider's handling of prompts and API keys is governed by its own privacy policy and terms.",
    category: "privacy",
  },
];
