import {
  DIFFICULTIES,
  LANGUAGES,
  SCENARIOS,
  type Difficulty,
  type Language,
  type ScenarioKey,
  type TrainingSession,
} from "@/lib/types";

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

type SessionMap = Map<string, TrainingSession>;

const globalForSessions = globalThis as typeof globalThis & {
  prepitchSessions?: SessionMap;
};

const sessionStore: SessionMap = globalForSessions.prepitchSessions ?? new Map();

if (!globalForSessions.prepitchSessions) {
  globalForSessions.prepitchSessions = sessionStore;
}

function pruneOldSessions() {
  const now = Date.now();

  for (const [id, session] of sessionStore.entries()) {
    if (now - session.createdAt > TWO_HOURS_MS) {
      sessionStore.delete(id);
    }
  }
}

export function isValidScenario(input: string): input is ScenarioKey {
  return input in SCENARIOS;
}

export function isValidDifficulty(input: string): input is Difficulty {
  return (DIFFICULTIES as readonly string[]).includes(input);
}

export function isValidLanguage(input: string): input is Language {
  return (LANGUAGES as readonly string[]).includes(input);
}

export function createSession(
  scenario: ScenarioKey,
  difficulty: Difficulty,
  language: Language,
) {
  pruneOldSessions();

  const id = crypto.randomUUID();
  const session: TrainingSession = {
    id,
    scenario,
    difficulty,
    language,
    messages: [{ role: "buyer", content: SCENARIOS[scenario].openingLine[language] }],
    userMessageCount: 0,
    createdAt: Date.now(),
  };

  sessionStore.set(id, session);

  return session;
}

export function getSession(sessionId: string) {
  return sessionStore.get(sessionId);
}
