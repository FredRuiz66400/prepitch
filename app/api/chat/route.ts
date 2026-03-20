import { generateBuyerReply } from "@/lib/ai";
import { END_SIMULATION_MESSAGE } from "@/lib/i18n";
import { getSession } from "@/lib/session-store";

const MAX_USER_MESSAGES = 10;

export async function POST(request: Request) {
  let payload: { sessionId?: string; message?: string };

  try {
    payload = (await request.json()) as { sessionId?: string; message?: string };
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!payload.sessionId || !payload.message) {
    return Response.json(
      { error: "sessionId and message are required." },
      { status: 400 },
    );
  }

  const session = getSession(payload.sessionId);

  if (!session) {
    return Response.json({ error: "Session not found." }, { status: 404 });
  }

  const userMessage = payload.message.trim();
  if (!userMessage) {
    return Response.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  session.messages.push({ role: "user", content: userMessage });
  session.userMessageCount += 1;

  if (session.userMessageCount >= MAX_USER_MESSAGES) {
    const endMessage = END_SIMULATION_MESSAGE[session.language];
    session.messages.push({ role: "buyer", content: endMessage });

    return Response.json({
      buyerMessage: endMessage,
      done: true,
      userMessageCount: session.userMessageCount,
      maxUserMessages: MAX_USER_MESSAGES,
    });
  }

  const buyerMessage = await generateBuyerReply({
    scenario: session.scenario,
    difficulty: session.difficulty,
    language: session.language,
    transcript: session.messages,
    userMessageCount: session.userMessageCount,
  });

  session.messages.push({ role: "buyer", content: buyerMessage });

  return Response.json({
    buyerMessage,
    done: false,
    userMessageCount: session.userMessageCount,
    maxUserMessages: MAX_USER_MESSAGES,
  });
}
