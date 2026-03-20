"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import type { Difficulty, ScenarioKey } from "@/lib/types";
import {
  DIFFICULTY_LABELS,
  getScenarioLabel,
  SCENARIO_DESCRIPTIONS,
  UI_COPY,
} from "@/lib/i18n";
import { useLanguage } from "@/app/providers/language-provider";

const scenarioOptions: ScenarioKey[] = ["budget", "priority", "internal"];

const difficultyOptions: Difficulty[] = ["easy", "medium", "hard"];

export default function ScenarioPage() {
  const { language } = useLanguage();
  const copy = UI_COPY[language].scenario;
  const router = useRouter();
  const [scenario, setScenario] = useState<ScenarioKey>("budget");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");

  const onStartSimulation = (event: FormEvent) => {
    event.preventDefault();

    const params = new URLSearchParams({
      scenario,
      difficulty,
    });

    router.push(`/simulation?${params.toString()}`);
  };

  return (
    <main className="app-shell">
      <section className="card hero">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="subtitle">{copy.subtitle}</p>

        <form onSubmit={onStartSimulation}>
          <div className="scenario-grid">
            {scenarioOptions.map((option) => (
              <button
                key={option}
                type="button"
                className={`option-card ${scenario === option ? "selected" : ""}`}
                onClick={() => setScenario(option)}
              >
                <strong>{getScenarioLabel(option, language)}</strong>
                <p>{SCENARIO_DESCRIPTIONS[language][option]}</p>
              </button>
            ))}
          </div>

          <h2 className="section-title">{copy.difficultyTitle}</h2>
          <div className="chip-row">
            {difficultyOptions.map((option) => (
              <button
                key={option}
                type="button"
                className={`chip ${difficulty === option ? "selected" : ""}`}
                onClick={() => setDifficulty(option)}
              >
                {DIFFICULTY_LABELS[language][option]}
              </button>
            ))}
          </div>

          <div className="button-row">
            <button type="submit" className="btn">
              {copy.start}
            </button>
            <Link href="/" className="btn secondary">
              {copy.back}
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}
