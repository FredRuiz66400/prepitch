import { generateFeedback } from "@/lib/ai";
import { getSession } from "@/lib/session-store";

export async function POST(request: Request) {
  let payload: { sessionId?: string };

  try {
    payload = (await request.json()) as { sessionId?: string };
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!payload.sessionId) {
    return Response.json({ error: "sessionId is required." }, { status: 400 });
  }

  const session = getSession(payload.sessionId);

  if (!session) {
    return Response.json({ error: "Session not found." }, { status: 404 });
  }

  const userMessages = session.messages
    .filter((message) => message.role === "user")
    .map((message) => message.content);

  const feedback = await generateFeedback(userMessages, session.language);

  return Response.json({
    ...feedback,
    scenario: session.scenario,
    difficulty: session.difficulty,
    language: session.language,
  });
}
