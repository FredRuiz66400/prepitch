import {
  createSession,
  getSession,
  isValidDifficulty,
  isValidLanguage,
  isValidScenario,
} from "@/lib/session-store";
import { SCENARIOS } from "@/lib/types";

const MAX_USER_MESSAGES = 10;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("sessionId");

  if (!sessionId) {
    return Response.json({ error: "sessionId is required." }, { status: 400 });
  }

  const session = getSession(sessionId);

  if (!session) {
    return Response.json({ error: "Session not found." }, { status: 404 });
  }

  return Response.json({
    sessionId: session.id,
    scenarioKey: session.scenario,
    scenario: SCENARIOS[session.scenario].label[session.language],
    difficulty: session.difficulty,
    language: session.language,
    messages: session.messages,
    userMessageCount: session.userMessageCount,
    maxUserMessages: MAX_USER_MESSAGES,
    done: session.userMessageCount >= MAX_USER_MESSAGES,
  });
}

export async function POST(request: Request) {
  let payload: { scenario?: string; difficulty?: string; language?: string };

  try {
    payload = (await request.json()) as {
      scenario?: string;
      difficulty?: string;
      language?: string;
    };
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const scenario = payload.scenario ?? "budget";
  const difficulty = payload.difficulty ?? "medium";
  const language = payload.language ?? "fr";

  if (!isValidScenario(scenario)) {
    return Response.json({ error: "Invalid scenario." }, { status: 400 });
  }

  if (!isValidDifficulty(difficulty)) {
    return Response.json({ error: "Invalid difficulty." }, { status: 400 });
  }

  if (!isValidLanguage(language)) {
    return Response.json({ error: "Invalid language." }, { status: 400 });
  }

  const session = createSession(scenario, difficulty, language);

  return Response.json({
    sessionId: session.id,
    scenario: SCENARIOS[session.scenario].label[session.language],
    scenarioKey: session.scenario,
    difficulty: session.difficulty,
    language: session.language,
    firstMessage: session.messages[0].content,
    maxUserMessages: MAX_USER_MESSAGES,
  });
}
