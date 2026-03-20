"use client";

import { UI_COPY } from "@/lib/i18n";
import { useLanguage } from "@/app/providers/language-provider";

export default function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  const copy = UI_COPY[language];

  return (
    <div className="language-switch" role="group" aria-label={copy.switchLabel}>
      <button
        type="button"
        className={`language-btn ${language === "fr" ? "active" : ""}`}
        onClick={() => setLanguage("fr")}
      >
        FR
      </button>
      <button
        type="button"
        className={`language-btn ${language === "en" ? "active" : ""}`}
        onClick={() => setLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
