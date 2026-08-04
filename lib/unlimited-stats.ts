import type { GameMode } from "@/lib/game-session";
import { formatUnlimitedPoints } from "@/lib/unlimited-points";

export type UnlimitedModeStats = {
  /** Sum of guess counts across completed Digimon (runs). */
  attemptSum: number;
  /** Digimon correctly solved in Unlimited. */
  roundsCompleted: number;
  highestStreak: number;
  highestScore: number;
};

const STORAGE_KEY = "digidle-unlimited-stats";

const defaultStats = (): UnlimitedModeStats => ({
  attemptSum: 0,
  roundsCompleted: 0,
  highestStreak: 0,
  highestScore: 0,
});

function loadAllStats(): Record<GameMode, UnlimitedModeStats> {
  if (typeof window === "undefined") {
    return {
      classic: defaultStats(),
      digivolutionpath: defaultStats(),
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        classic: defaultStats(),
        digivolutionpath: defaultStats(),
      };
    }

    const parsed = JSON.parse(raw) as Partial<
      Record<
        GameMode,
        Partial<UnlimitedModeStats> & { attempts?: number }
      >
    >;

    const readMode = (mode: GameMode): UnlimitedModeStats => {
      const stored = parsed[mode];
      const attemptSum =
        typeof stored?.attemptSum === "number" && stored.attemptSum >= 0
          ? Math.floor(stored.attemptSum)
          : 0;
      const roundsCompleted =
        typeof stored?.roundsCompleted === "number" &&
        stored.roundsCompleted >= 0
          ? Math.floor(stored.roundsCompleted)
          : 0;

      return {
        attemptSum,
        roundsCompleted,
        highestStreak:
          typeof stored?.highestStreak === "number" && stored.highestStreak >= 0
            ? Math.floor(stored.highestStreak)
            : 0,
        highestScore:
          typeof stored?.highestScore === "number" && stored.highestScore >= 0
            ? Math.floor(stored.highestScore)
            : 0,
      };
    };

    return {
      classic: readMode("classic"),
      digivolutionpath: readMode("digivolutionpath"),
    };
  } catch {
    return {
      classic: defaultStats(),
      digivolutionpath: defaultStats(),
    };
  }
}

function saveAllStats(stats: Record<GameMode, UnlimitedModeStats>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export function getUnlimitedModeStats(mode: GameMode): UnlimitedModeStats {
  return loadAllStats()[mode];
}

/** Record an unlimited guess; completed Digimon increment roundsCompleted. */
export function recordUnlimitedStatsEvent(
  mode: GameMode,
  {
    score,
    streak,
    correct,
    attemptsThisRun,
  }: {
    score: number;
    streak: number;
    correct: boolean;
    /** Guesses used on this Digimon when solved. */
    attemptsThisRun?: number;
  },
): UnlimitedModeStats {
  const all = loadAllStats();
  const current = all[mode];
  const solvedAttempts =
    correct &&
    typeof attemptsThisRun === "number" &&
    attemptsThisRun > 0
      ? Math.floor(attemptsThisRun)
      : 0;

  const next: UnlimitedModeStats = {
    attemptSum: current.attemptSum + solvedAttempts,
    roundsCompleted: current.roundsCompleted + (solvedAttempts > 0 ? 1 : 0),
    highestStreak: Math.max(current.highestStreak, Math.max(0, streak)),
    highestScore: Math.max(current.highestScore, Math.max(0, score)),
  };
  all[mode] = next;
  saveAllStats(all);
  return next;
}

/** Update peaks without counting a completed Digimon (e.g. after buying a hint). */
export function syncUnlimitedStatsPeaks(
  mode: GameMode,
  {
    score,
    streak,
  }: {
    score: number;
    streak: number;
  },
): UnlimitedModeStats {
  const all = loadAllStats();
  const current = all[mode];
  const next: UnlimitedModeStats = {
    attemptSum: current.attemptSum,
    roundsCompleted: current.roundsCompleted,
    highestStreak: Math.max(current.highestStreak, Math.max(0, streak)),
    highestScore: Math.max(current.highestScore, Math.max(0, score)),
  };
  all[mode] = next;
  saveAllStats(all);
  return next;
}

export function formatUnlimitedStatScore(score: number): string {
  return formatUnlimitedPoints(score);
}

export function notifyUnlimitedStatsUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("digidle-unlimited-stats-updated"));
}
