"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ACTIVE_SESSION_STORAGE_KEY } from "@/lib/constants";
import { DIFFICULTY_LABELS, getScenarioLabel, UI_COPY } from "@/lib/i18n";
import { type Difficulty, type Language, type ScenarioKey } from "@/lib/types";
import { useLanguage } from "@/app/providers/language-provider";

type ActiveSessionSnapshot = {
  sessionId: string;
  scenario: ScenarioKey;
  difficulty: Difficulty;
  language: Language;
};

type SessionResumeResponse = {
  sessionId: string;
  scenarioKey: ScenarioKey;
  difficulty: Difficulty;
  language: Language;
  done: boolean;
};

export default function Home() {
  const { language } = useLanguage();
  const copy = UI_COPY[language].dashboard;
  const [activeSession, setActiveSession] = useState<ActiveSessionSnapshot | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);

    if (!stored) {
      return;
    }

    let snapshot: ActiveSessionSnapshot;

    try {
      snapshot = JSON.parse(stored) as ActiveSessionSnapshot;
    } catch {
      window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      return;
    }

    const checkSession = async () => {
      try {
        const response = await fetch(
          `/api/session?sessionId=${encodeURIComponent(snapshot.sessionId)}`,
          {
            method: "GET",
          },
        );

        if (!response.ok) {
          window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
          setActiveSession(null);
          return;
        }

        const payload = (await response.json()) as SessionResumeResponse;

        if (payload.done) {
          window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
          setActiveSession(null);
          return;
        }

        setActiveSession({
          sessionId: payload.sessionId,
          scenario: payload.scenarioKey,
          difficulty: payload.difficulty,
          language: payload.language,
        });
      } catch {
        window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        setActiveSession(null);
      }
    };

    void checkSession();
  }, []);

  const onClearSession = () => {
    window.localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    setActiveSession(null);
  };

  return (
    <main className="app-shell">
      <section className="card hero">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>Prepitch</h1>
        <p className="subtitle">{copy.subtitle}</p>
        <Link href="/scenario" className="btn">
          {copy.start}
        </Link>
      </section>

      <section className="grid-two">
        <article className="card">
          <h2 className="section-title">{copy.progressTitle}</h2>
          <p className="progress-value">{copy.progressValue}</p>
        </article>

        <article className="card">
          <h2 className="section-title">{copy.focusTitle}</h2>
          <ul className="focus-list">
            {copy.focusAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </article>
      </section>

      {activeSession ? (
        <section className="card">
          <h2 className="section-title">{copy.resumeTitle}</h2>
          <p className="subtitle compact">{copy.resumeSubtitle}</p>
          <p className="meta-text strong">
            {getScenarioLabel(activeSession.scenario, language)} | {DIFFICULTY_LABELS[language][activeSession.difficulty]}
          </p>
          <div className="button-row">
            <Link
              href={`/simulation?sessionId=${encodeURIComponent(activeSession.sessionId)}`}
              className="btn"
            >
              {copy.resumeButton}
            </Link>
            <button type="button" className="btn secondary" onClick={onClearSession}>
              {copy.clearResume}
            </button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
