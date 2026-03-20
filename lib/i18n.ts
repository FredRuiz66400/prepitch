import { SCENARIOS, type Difficulty, type Language, type ScenarioKey } from "@/lib/types";

export const UI_COPY = {
  fr: {
    switchLabel: "Langue",
    dashboard: {
      eyebrow: "Simulateur d'entrainement commercial",
      subtitle: "Entrainez-vous sur les objections qui vous font perdre des deals.",
      start: "Commencer l'entrainement",
      progressTitle: "Votre progression",
      progressValue: "Traitement des objections : 62%",
      focusTitle: "Axes de progression",
      resumeTitle: "Entrainement en cours",
      resumeSubtitle: "Reprenez votre simulation la ou vous l'avez laissee.",
      resumeButton: "Reprendre l'entrainement",
      clearResume: "Supprimer cette session",
      focusAreas: [
        "Objection budget",
        "Objection priorite",
        "Objection decideur",
      ],
    },
    scenario: {
      eyebrow: "Configuration",
      title: "Choisissez votre scenario d'entrainement",
      subtitle:
        "Selectionnez une objection pour une session ciblee de 3 a 5 minutes.",
      difficultyTitle: "Difficulte",
      start: "Lancer la simulation",
      back: "Retour au tableau de bord",
    },
    simulation: {
      eyebrow: "Simulation en direct",
      preparing: "Preparation de la simulation...",
      starting: "Demarrage du profil acheteur...",
      resuming: "Reprise de votre session sauvegardee...",
      turns: "Tours",
      difficulty: "Difficulte",
      inputPlaceholder: "Tapez votre reponse...",
      send: "Envoyer",
      sending: "Envoi...",
      doneRedirect: "Fin de simulation atteinte. Redirection vers le feedback...",
      hint: "Restez concis et reliez votre reponse a l'impact business.",
      autosave: "Votre progression est sauvegardee automatiquement sur cet appareil.",
      backDashboard: "Retour au tableau de bord",
      initError: "Impossible d'initialiser la simulation. Veuillez reessayer.",
      resumeError:
        "Impossible de reprendre cette session. Une nouvelle simulation a ete creee.",
      sendError: "Le message n'a pas pu etre envoye. Veuillez reessayer.",
    },
    feedback: {
      eyebrow: "Rapport de simulation",
      title: "Votre performance",
      loading: "Chargement du feedback...",
      analyzing: "Analyse de votre conversation...",
      noSession: "Aucune session de simulation trouvee.",
      loadError: "Impossible de charger le feedback pour cette session.",
      scoreTitle: "Score",
      scoreLabel: "Score de traitement des objections :",
      strengthsTitle: "Ce que vous avez bien fait",
      mistakesTitle: "Ce que vous devez ameliorer",
      recommendationTitle: "Recommendation",
      retry: "Reessayer ce scenario",
      back: "Retour au tableau de bord",
    },
  },
  en: {
    switchLabel: "Language",
    dashboard: {
      eyebrow: "Sales Training Simulator",
      subtitle: "Train on the objections that make you lose deals.",
      start: "Start training",
      progressTitle: "Your progress",
      progressValue: "Objection handling: 62%",
      focusTitle: "Focus areas",
      resumeTitle: "Training in progress",
      resumeSubtitle: "Resume your simulation where you left off.",
      resumeButton: "Resume training",
      clearResume: "Discard this session",
      focusAreas: [
        "Budget objection",
        "Priority objection",
        "Decision-maker objection",
      ],
    },
    scenario: {
      eyebrow: "Scenario Setup",
      title: "Choose your training scenario",
      subtitle:
        "Pick one objection and start a focused 3-5 minute practice session.",
      difficultyTitle: "Difficulty",
      start: "Start simulation",
      back: "Back to dashboard",
    },
    simulation: {
      eyebrow: "Live Simulation",
      preparing: "Preparing simulation...",
      starting: "Starting the buyer simulation...",
      resuming: "Resuming your saved session...",
      turns: "Turns",
      difficulty: "Difficulty",
      inputPlaceholder: "Type your response...",
      send: "Send",
      sending: "Sending...",
      doneRedirect: "End of simulation reached. Redirecting to feedback...",
      hint: "Keep responses concise and focused on business impact.",
      autosave: "Your progress is auto-saved on this device.",
      backDashboard: "Back to dashboard",
      initError: "Could not initialize the simulation. Please retry.",
      resumeError: "Could not resume this session. A new simulation was started.",
      sendError: "Message could not be sent. Please try again.",
    },
    feedback: {
      eyebrow: "Simulation Report",
      title: "Your performance",
      loading: "Loading feedback...",
      analyzing: "Analyzing your conversation...",
      noSession: "No simulation session found.",
      loadError: "Could not load feedback for this session.",
      scoreTitle: "Score",
      scoreLabel: "Objection handling score:",
      strengthsTitle: "What you did well",
      mistakesTitle: "What to improve",
      recommendationTitle: "Recommendation",
      retry: "Retry this scenario",
      back: "Back to dashboard",
    },
  },
} as const;

export const DIFFICULTY_LABELS: Record<Language, Record<Difficulty, string>> = {
  fr: {
    easy: "Facile",
    medium: "Moyen",
    hard: "Difficile",
  },
  en: {
    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
  },
};

export const SCENARIO_DESCRIPTIONS: Record<Language, Record<ScenarioKey, string>> = {
  fr: {
    budget: "Le prospect insiste sur le cout et bloque sur le budget.",
    priority:
      "Le prospect ne voit pas l'urgence et ne priorise pas le sujet.",
    internal:
      "Le prospect se refugie derriere un alignement interne necessaire.",
  },
  en: {
    budget: "Buyer keeps saying cost is the blocker.",
    priority: "Buyer does not see urgency in fixing the problem now.",
    internal: "Buyer avoids commitment behind internal alignment.",
  },
};

export const END_SIMULATION_MESSAGE: Record<Language, string> = {
  fr: "Fin de simulation",
  en: "End of simulation",
};

export function getScenarioLabel(scenario: ScenarioKey, language: Language) {
  return SCENARIOS[scenario].label[language];
}
