export const LANGUAGES = ["fr", "en"] as const;

export type Language = (typeof LANGUAGES)[number];

export const SCENARIOS = {
  budget: {
    label: {
      fr: "Objection budget",
      en: "Budget objection",
    },
    openingLine: {
      fr: "Honnetement votre solution a l'air interessante, mais nous n'avons pas le budget cette annee.",
      en: "Honestly your solution looks interesting, but we do not have the budget this year.",
    },
  },
  priority: {
    label: {
      fr: "Pas une priorite",
      en: "Not a priority",
    },
    openingLine: {
      fr: "Je comprends votre proposition, mais ce n'est pas une priorite pour nous maintenant.",
      en: "I get what you are selling, but this is not a priority for us right now.",
    },
  },
  internal: {
    label: {
      fr: "Discussion interne necessaire",
      en: "Need to discuss internally",
    },
    openingLine: {
      fr: "Il faut probablement une discussion interne avant de pouvoir avancer.",
      en: "This probably needs an internal discussion before we can move forward.",
    },
  },
} as const;

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export type ScenarioKey = keyof typeof SCENARIOS;
export type Difficulty = (typeof DIFFICULTIES)[number];

export function isLanguage(input: string): input is Language {
  return (LANGUAGES as readonly string[]).includes(input);
}

export type MessageRole = "buyer" | "user";

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

export interface TrainingSession {
  id: string;
  scenario: ScenarioKey;
  difficulty: Difficulty;
  language: Language;
  messages: ChatMessage[];
  userMessageCount: number;
  createdAt: number;
}

export interface FeedbackResult {
  score: number;
  strengths: string[];
  mistakes: string[];
  recommendation: string;
}
