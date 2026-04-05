// Personality unlock system — persisted in localStorage
// Maid-chan and DnD Master: always available
// Degen Sensei: score 10+ in any game
// GLaDOS: solve WTF Daily or complete 3 different games

const STORAGE_KEY = "solana-wtf-progress";

export interface GameProgress {
  gamesCompleted: string[]; // unique game IDs completed
  bestScores: Record<string, number>; // gameId -> best score
  dailySolved: boolean;
  unlockedPersonalities: string[];
}

const DEFAULT_PROGRESS: GameProgress = {
  gamesCompleted: [],
  bestScores: {},
  dailySolved: false,
  unlockedPersonalities: ["maid", "dm"],
};

export function getProgress(): GameProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(progress: GameProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function recordGameResult(gameId: string, score: number) {
  const progress = getProgress();

  // Track best score
  if (!progress.bestScores[gameId] || score > progress.bestScores[gameId]) {
    progress.bestScores[gameId] = score;
  }

  // Track unique games completed
  if (!progress.gamesCompleted.includes(gameId)) {
    progress.gamesCompleted.push(gameId);
  }

  // Track daily solved
  if (gameId === "daily") {
    progress.dailySolved = true;
  }

  // Check unlock conditions
  checkUnlocks(progress);

  saveProgress(progress);
  return progress;
}

function checkUnlocks(progress: GameProgress) {
  // Degen Sensei: score 10+ in any game
  const hasHighScore = Object.values(progress.bestScores).some((s) => s >= 10);
  if (hasHighScore && !progress.unlockedPersonalities.includes("degen")) {
    progress.unlockedPersonalities.push("degen");
  }

  // GLaDOS: solve WTF Daily OR complete 3 different games
  const hasThreeGames = progress.gamesCompleted.length >= 3;
  if (
    (progress.dailySolved || hasThreeGames) &&
    !progress.unlockedPersonalities.includes("glados")
  ) {
    progress.unlockedPersonalities.push("glados");
  }
}

export function isPersonalityUnlocked(id: string): boolean {
  return getProgress().unlockedPersonalities.includes(id);
}

export function getUnlockRequirement(id: string): string {
  switch (id) {
    case "degen":
      return "Score 10+ in any game";
    case "glados":
      return "Solve WTF Daily or complete 3 games";
    default:
      return "";
  }
}
