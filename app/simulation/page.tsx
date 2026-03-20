"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  SCENARIOS,
  type ChatMessage,
  type Difficulty,
  type Language,
  type ScenarioKey,
} from "@/lib/types";
import { DIFFICULTY_LABELS, getScenarioLabel, UI_COPY } from "@/lib/i18n";
import { useLanguage } from "@/app/providers/language-provider";
import { ACTIVE_SESSION_STORAGE_KEY } from "@/lib/constants";

type SessionResponse = {
  sessionId: string;
  scenarioKey: ScenarioKey;
  difficulty: Difficulty;
  language: Language;
  firstMessage: string;
  maxUserMessages: number;
};

type SessionResumeResponse = {
  sessionId: string;
  scenarioKey: ScenarioKey;
  difficulty: Difficulty;
  language: Language;
  messages: ChatMessage[];
  maxUserMessages: number;
  done: boolean;
};

type ChatResponse = {
  buyerMessage: string;
  done: boolean;
  maxUserMessages: number;
};

function persistActiveSession(session: {
  sessionId: string;
  scenario: ScenarioKey;
  difficulty: Difficulty;
  language: Language;
}) {
  window.localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearActiveSession() {
  window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
}

function isScenarioKey(value: string): value is ScenarioKey {
  return value in SCENARIOS;
}

function isDifficulty(value: string): value is Difficulty {
  return value === "easy" || value === "medium" || value === "hard";
}

export default function SimulationPage() {
  return (
    <Suspense
      fallback={
        <main className="app-shell">
          <section className="card">
            <p className="status-line">Chargement / Loading...</p>
          </section>
        </main>
      }
    >
      <SimulationPageContent />
    </Suspense>
  );
}

function SimulationPageContent() {
  const { language, setLanguage } = useLanguage();
  const copy = UI_COPY[language].simulation;
  const router = useRouter();
  const searchParams = useSearchParams();
  const endRef = useRef<HTMLDivElement | null>(null);
  const startedRef = useRef(false);

  const resumeSessionId = useMemo(() => searchParams.get("sessionId"), [searchParams]);

  const scenario = useMemo(() => {
    const raw = searchParams.get("scenario") ?? "budget";
    return isScenarioKey(raw) ? raw : "budget";
  }, [searchParams]);

  const difficulty = useMemo(() => {
    const raw = searchParams.get("difficulty") ?? "medium";
    return isDifficulty(raw) ? raw : "medium";
  }, [searchParams]);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [done, setDone] = useState(false);
  const [maxUserMessages, setMaxUserMessages] = useState(10);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const userMessageCount = useMemo(
    () => messages.filter((message) => message.role === "user").length,
    [messages],
  );

  useEffect(() => {
    if (startedRef.current) {
      return;
    }

    startedRef.current = true;

    const initializeSession = async () => {
      if (resumeSessionId) {
        try {
          setError(null);
          const response = await fetch(
            `/api/session?sessionId=${encodeURIComponent(resumeSessionId)}`,
            {
              method: "GET",
            },
          );

          if (response.ok) {
            const payload = (await response.json()) as SessionResumeResponse;

            if (payload.language !== language) {
              setLanguage(payload.language);
            }

            setSessionId(payload.sessionId);
            setMaxUserMessages(payload.maxUserMessages ?? 10);
            setMessages(payload.messages ?? []);
            setDone(payload.done);

            if (payload.done) {
              clearActiveSession();
            } else {
              persistActiveSession({
                sessionId: payload.sessionId,
                scenario: payload.scenarioKey,
                difficulty: payload.difficulty,
                language: payload.language,
              });
            }

            setIsInitializing(false);
            return;
          }
        } catch {
          // Fall through to create a new session.
        }

        clearActiveSession();
        setNotice(copy.resumeError);
      }

      try {
        setError(null);
        const response = await fetch("/api/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ scenario, difficulty, language }),
        });

        if (!response.ok) {
          throw new Error("Unable to start simulation.");
        }

        const payload = (await response.json()) as SessionResponse;

        setSessionId(payload.sessionId);
        setMaxUserMessages(payload.maxUserMessages ?? 10);
        setMessages([{ role: "buyer", content: payload.firstMessage }]);

        persistActiveSession({
          sessionId: payload.sessionId,
          scenario: payload.scenarioKey,
          difficulty: payload.difficulty,
          language: payload.language,
        });
      } catch {
        setError(copy.initError);
      } finally {
        setIsInitializing(false);
      }
    };

    void initializeSession();
  }, [
    copy.initError,
    copy.resumeError,
    difficulty,
    language,
    resumeSessionId,
    scenario,
    setLanguage,
  ]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const message = input.trim();
    if (!message || !sessionId || isSending || done) {
      return;
    }

    setError(null);
    setInput("");
    setIsSending(true);
    setMessages((previous) => [...previous, { role: "user", content: message }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to continue simulation.");
      }

      const payload = (await response.json()) as ChatResponse;

      setMaxUserMessages(payload.maxUserMessages ?? 10);
      setMessages((previous) => [
        ...previous,
        { role: "buyer", content: payload.buyerMessage },
      ]);

      if (payload.done) {
        setDone(true);
        clearActiveSession();
        setTimeout(() => {
          router.push(`/feedback?sessionId=${sessionId}`);
        }, 900);
      }
    } catch {
      setError(copy.sendError);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="card">
        <div className="chat-header">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>{getScenarioLabel(scenario, language)}</h1>
          </div>
          <div className="header-actions">
            <p className="meta-text">
              {copy.difficulty}: {DIFFICULTY_LABELS[language][difficulty]} | {copy.turns}: {userMessageCount}/{maxUserMessages}
            </p>
            <Link href="/" className="btn secondary btn-small">
              {copy.backDashboard}
            </Link>
          </div>
        </div>

        {error ? <p className="error-box">{error}</p> : null}
        {notice ? <p className="status-line">{notice}</p> : null}

        {isInitializing ? (
          <p className="status-line">{resumeSessionId ? copy.resuming : copy.starting}</p>
        ) : (
          <>
            <div className="chat-log">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`chat-message ${message.role}`}
                >
                  {message.content}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <form className="composer" onSubmit={onSubmit}>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={copy.inputPlaceholder}
                disabled={isSending || done}
              />
              <button type="submit" className="btn" disabled={isSending || done}>
                {isSending ? copy.sending : copy.send}
              </button>
            </form>

            {done ? (
              <p className="status-line">{copy.doneRedirect}</p>
            ) : (
              <>
                <p className="status-line">{copy.hint}</p>
                <p className="status-line">{copy.autosave}</p>
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
