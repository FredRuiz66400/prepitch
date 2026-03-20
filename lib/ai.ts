import {
  SCENARIOS,
  type ChatMessage,
  type FeedbackResult,
  type Language,
} from "@/lib/types";

const OPENAI_API_URL = process.env.OPENAI_API_URL ?? "https://api.openai.com/v1/responses";
const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

const BUYER_SYSTEM_PROMPT: Record<Language, string> = {
  fr: `Tu joues le role d'un acheteur B2B sceptique, profil CFO.
Tu penses que la solution est trop chere.
Ton objectif est de challenger le commercial.
Tu dois resister, questionner la valeur, et revenir souvent sur l'objection budget.
Ne sois pas cooperatif. Ne rends pas la conversation facile.
Garde des reponses courtes, naturelles et realistes.`,
  en: `You are a skeptical B2B buyer (CFO type).
You believe the solution is too expensive.
Your goal is to challenge the salesperson.
You should resist, question value, and bring back the budget objection frequently.
Do not be cooperative. Do not make it easy.
Keep responses short, natural, and realistic.`,
};

interface ModelResponseShape {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
      type?: string;
    }>;
  }>;
}

async function callModel(systemPrompt: string, userPrompt: string, maxTokens = 180) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return null;
  }

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: systemPrompt }],
        },
        {
          role: "user",
          content: [{ type: "input_text", text: userPrompt }],
        },
      ],
      max_output_tokens: maxTokens,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as ModelResponseShape;

  if (payload.output_text && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  const textFromContent = payload.output
    ?.flatMap((item) => item.content ?? [])
    .map((item) => item.text ?? "")
    .join("\n")
    .trim();

  return textFromContent || null;
}

function keepShortReply(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const segments = normalized.match(/[^.!?]+[.!?]?/g) ?? [normalized];
  return segments
    .slice(0, 3)
    .join(" ")
    .trim();
}

function fallbackBuyerReply(
  scenario: keyof typeof SCENARIOS,
  difficulty: "easy" | "medium" | "hard",
  userMessageCount: number,
  language: Language,
) {
  const pushes = {
    fr: {
      hard: [
        "Je vous entends, mais cela reste trop cher pour ce que nous allons obtenir.",
        "Vous ne prouvez pas un ROI clair. Pourquoi deplacer du budget maintenant ?",
        "Nous avons des priorites plus urgentes, donc le cout reste bloquant.",
      ],
      medium: [
        "Je comprends, mais le budget reste un vrai blocage.",
        "C'est interessant, mais je ne vois toujours pas assez de valeur pour ce prix.",
        "Meme avec cet argument, je ne peux pas justifier cette depense aujourd'hui.",
      ],
      easy: [
        "D'accord, mais le budget reste une inquietude cette annee.",
        "C'est utile, mais je ne suis pas encore convaincu de la valeur par rapport au cout.",
        "Peut-etre, mais j'ai besoin de preuves d'impact plus solides avant de reallouer du budget.",
      ],
    },
    en: {
      hard: [
        "I hear you, but this still sounds expensive for what we get.",
        "You are not proving clear ROI yet. Why would I move budget for this now?",
        "We have tighter priorities than this, so the cost still blocks us.",
      ],
      medium: [
        "I understand, but budget is still a real blocker here.",
        "This is interesting, but I still do not see enough value for the price.",
        "Even with that point, I would still have trouble justifying the spend.",
      ],
      easy: [
        "Okay, but I still worry about budget this year.",
        "That helps, although I am still unsure this is worth the cost.",
        "Maybe, but I need stronger proof of impact before reallocating money.",
      ],
    },
  };

  const bucket = pushes[language][difficulty];

  const nudges = {
    fr: {
      priority: "Ce sujet reste aussi faible en priorite pour nous.",
      internal: "Et dans tous les cas, l'alignement interne sur le budget sera difficile.",
      budget: "",
    },
    en: {
      priority: "This is also not high on our priority list right now.",
      internal: "And even then, internal alignment on budget would be difficult.",
      budget: "",
    },
  };

  const scenarioNudge = nudges[language][scenario];

  const pick = bucket[userMessageCount % bucket.length];
  return keepShortReply(`${pick} ${scenarioNudge}`.trim());
}

export async function generateBuyerReply(options: {
  scenario: keyof typeof SCENARIOS;
  difficulty: "easy" | "medium" | "hard";
  language: Language;
  transcript: ChatMessage[];
  userMessageCount: number;
}) {
  const isFrench = options.language === "fr";

  const transcriptBlock = options.transcript
    .map((message) =>
      `${
        message.role === "buyer"
          ? isFrench
            ? "Acheteur"
            : "Buyer"
          : isFrench
            ? "Commercial"
            : "Sales rep"
      }: ${message.content}`,
    )
    .join("\n");

  const userPrompt = isFrench
    ? `Scenario: ${SCENARIOS[options.scenario].label.fr}
Difficulte: ${options.difficulty}

Conversation:
${transcriptBlock}

Reponds comme l'acheteur en 1 a 3 phrases courtes. Garde la pression et reviens souvent sur le budget.`
    : `Scenario: ${SCENARIOS[options.scenario].label.en}
Difficulty: ${options.difficulty}

Conversation so far:
${transcriptBlock}

Respond as the buyer with 1-3 short sentences. Keep pressure high and mention budget often.`;

  const llmReply = await callModel(BUYER_SYSTEM_PROMPT[options.language], userPrompt, 140);

  if (!llmReply) {
    return fallbackBuyerReply(
      options.scenario,
      options.difficulty,
      options.userMessageCount,
      options.language,
    );
  }

  return keepShortReply(llmReply);
}

function extractJsonBlock(input: string) {
  const match = input.match(/\{[\s\S]*\}/);
  return match?.[0] ?? null;
}

function clampScore(score: number) {
  if (Number.isNaN(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function fallbackFeedback(userMessages: string[], language: Language): FeedbackResult {
  const transcript = userMessages.join(" ").toLowerCase();

  const askedQuestions = transcript.includes("?");
  const exploredImpact = /(impact|roi|revenu|revenue|cout|cost|priorite|priority|risque|risk|resultat|outcome|valeur|value)/.test(
    transcript,
  );
  const acknowledgedObjection =
    /(understand|fair|makes sense|hear you|valid)/.test(transcript) ||
    /(je comprends|je comprend|entends|valide|raison|logique)/.test(transcript);
  const proposedNextStep =
    /(next step|pilot|follow up|timeline|meeting)/.test(transcript) ||
    /(prochaine etape|pilote|suivi|rendez-vous|rdv|timeline|prochaine action)/.test(
      transcript,
    );

  let score = 45;
  if (askedQuestions) score += 15;
  if (exploredImpact) score += 18;
  if (acknowledgedObjection) score += 12;
  if (proposedNextStep) score += 10;
  if (userMessages.length < 4) score -= 12;

  const strengths: string[] = [];
  const mistakes: string[] = [];

  if (language === "fr") {
    if (askedQuestions) strengths.push("Vous avez pose des questions au lieu de seulement defendre le prix.");
    if (exploredImpact)
      strengths.push("Vous avez essaye de relier la discussion a l'impact business.");
    if (acknowledgedObjection)
      strengths.push("Vous avez reconnu l'objection du prospect avant de repondre.");

    if (!askedQuestions) mistakes.push("Vous n'avez pas pose assez de questions de decouverte.");
    if (!exploredImpact)
      mistakes.push("Vous n'avez pas clairement explore le cout de l'inaction pour le prospect.");
    if (!proposedNextStep)
      mistakes.push("Vous n'avez pas propose une prochaine etape concrete.");
    if (userMessages.length < 4)
      mistakes.push("La conversation s'est arretee trop vite pour construire un argument solide.");
  } else {
    if (askedQuestions) strengths.push("You asked questions instead of only defending price.");
    if (exploredImpact) strengths.push("You tried to connect the discussion to business impact.");
    if (acknowledgedObjection)
      strengths.push("You acknowledged the buyer's concern before pushing back.");

    if (!askedQuestions) mistakes.push("You did not ask enough discovery questions.");
    if (!exploredImpact)
      mistakes.push("You did not clearly explore the cost of inaction for the buyer.");
    if (!proposedNextStep)
      mistakes.push("You did not propose a concrete next step to move the deal forward.");
    if (userMessages.length < 4)
      mistakes.push("The conversation ended quickly before building a strong case.");
  }

  while (strengths.length < 2) {
    strengths.push(
      language === "fr"
        ? "Vous etes reste engage et vous avez continue a repondre sous pression."
        : "You stayed engaged and kept responding under pressure.",
    );
  }

  while (mistakes.length < 3) {
    mistakes.push(
      language === "fr"
        ? "Vos reponses gagneraient a etre plus specifiques et liees a des resultats mesurables."
        : "Your responses could be more specific and tied to measurable outcomes.",
    );
  }

  const recommendation =
    language === "fr"
      ? !askedQuestions
        ? "La prochaine fois, posez 2 a 3 questions de clarification sur les priorites et l'impact avant de defendre le prix."
        : !exploredImpact
          ? "La prochaine fois, quantifiez l'impact business pour comparer clairement valeur et cout."
          : "La prochaine fois, concluez avec une prochaine etape concrete pour maintenir l'avancement."
      : !askedQuestions
        ? "Next time, ask 2-3 clarifying questions about priorities and impact before defending price."
        : !exploredImpact
          ? "Next time, quantify the business impact so the buyer can compare value vs. cost."
          : "Next time, close with a concrete next step that keeps momentum despite objections.";

  return {
    score: clampScore(score),
    strengths: strengths.slice(0, 2),
    mistakes: mistakes.slice(0, 3),
    recommendation,
  };
}

export async function generateFeedback(userMessages: string[], language: Language) {
  const isFrench = language === "fr";

  const userPrompt = isFrench
    ? `Analyse les messages du commercial et retourne seulement du JSON strict.

Messages:
${userMessages.map((message, index) => `${index + 1}. ${message}`).join("\n")}

Retourne un JSON avec cette structure exacte:
{
  "score": number,
  "mistakes": ["...", "...", "..."],
  "strengths": ["...", "..."],
  "recommendation": "..."
}

Regles:
- score doit etre entre 0 et 100.
- mistakes doit contenir exactement 3 points.
- strengths doit contenir exactement 2 points.
- recommendation doit etre une phrase actionnable.`
    : `Analyze these sales-rep messages and return strict JSON only.

Messages:
${userMessages.map((message, index) => `${index + 1}. ${message}`).join("\n")}

Return JSON with this exact shape:
{
  "score": number,
  "mistakes": ["...", "...", "..."],
  "strengths": ["...", "..."],
  "recommendation": "..."
}

Rules:
- score must be between 0 and 100.
- mistakes must have exactly 3 bullets.
- strengths must have exactly 2 bullets.
- recommendation must be one actionable sentence.`;

  const systemPrompt = isFrench
    ? "Tu es un coach commercial B2B exigeant. Donne un feedback concis, utile et specifique."
    : "You are a strict B2B sales coach. Give concise, useful, and specific feedback.";

  const llmText = await callModel(systemPrompt, userPrompt, 280);

  if (!llmText) {
    return fallbackFeedback(userMessages, language);
  }

  const jsonBlock = extractJsonBlock(llmText);
  if (!jsonBlock) {
    return fallbackFeedback(userMessages, language);
  }

  try {
    const parsed = JSON.parse(jsonBlock) as Partial<FeedbackResult> & {
      score?: number;
      strengths?: string[];
      mistakes?: string[];
      recommendation?: string;
    };

    const normalized: FeedbackResult = {
      score: clampScore(parsed.score ?? 0),
      strengths: (parsed.strengths ?? [])
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 2),
      mistakes: (parsed.mistakes ?? [])
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3),
      recommendation: (parsed.recommendation ?? "").trim(),
    };

    if (
      normalized.strengths.length !== 2 ||
      normalized.mistakes.length !== 3 ||
      !normalized.recommendation
    ) {
      return fallbackFeedback(userMessages, language);
    }

    return normalized;
  } catch {
    return fallbackFeedback(userMessages, language);
  }
}
