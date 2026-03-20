"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { UI_COPY } from "@/lib/i18n";
import { useLanguage } from "@/app/providers/language-provider";

type FeedbackPayload = {
  score: number;
  strengths: string[];
  mistakes: string[];
  recommendation: string;
  scenario: "budget" | "priority" | "internal";
  difficulty: "easy" | "medium" | "hard";
};

export default function FeedbackPage() {
  return (
    <Suspense
      fallback={
        <main className="app-shell">
          <section className="card hero">
            <p className="status-line">Chargement / Loading...</p>
          </section>
        </main>
      }
    >
      <FeedbackPageContent />
    </Suspense>
  );
}

function FeedbackPageContent() {
  const { language } = useLanguage();
  const copy = UI_COPY[language].feedback;
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [feedback, setFeedback] = useState<FeedbackPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError(copy.noSession);
      setIsLoading(false);
      return;
    }

    const getFeedback = async () => {
      try {
        setError(null);
        const response = await fetch("/api/feedback", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        });

        if (!response.ok) {
          throw new Error("Unable to fetch feedback.");
        }

        const payload = (await response.json()) as FeedbackPayload;
        setFeedback(payload);
      } catch {
        setError(copy.loadError);
      } finally {
        setIsLoading(false);
      }
    };

    void getFeedback();
  }, [copy.loadError, copy.noSession, sessionId]);

  const onRetry = () => {
    if (!feedback) {
      router.push("/scenario");
      return;
    }

    const params = new URLSearchParams({
      scenario: feedback.scenario,
      difficulty: feedback.difficulty,
    });

    router.push(`/simulation?${params.toString()}`);
  };

  return (
    <main className="app-shell">
      <section className="card hero">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>

        {isLoading ? <p className="status-line">{copy.analyzing}</p> : null}
        {error ? <p className="error-box">{error}</p> : null}

        {feedback ? (
          <>
            <h2 className="section-title">{copy.scoreTitle}</h2>
            <p className="score">
              {copy.scoreLabel} {feedback.score}%
            </p>

            <h2 className="section-title">{copy.strengthsTitle}</h2>
            <ul className="bullet-list">
              {feedback.strengths.map((item, index) => (
                <li key={`strength-${index}`}>{item}</li>
              ))}
            </ul>

            <h2 className="section-title">{copy.mistakesTitle}</h2>
            <ul className="bullet-list">
              {feedback.mistakes.map((item, index) => (
                <li key={`mistake-${index}`}>{item}</li>
              ))}
            </ul>

            <h2 className="section-title">{copy.recommendationTitle}</h2>
            <p className="recommendation">{feedback.recommendation}</p>

            <div className="button-row">
              <button className="btn" onClick={onRetry}>
                {copy.retry}
              </button>
              <Link href="/" className="btn secondary">
                {copy.back}
              </Link>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
