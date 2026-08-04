import {
  getDailyAnswerForMode,
  getDailyDayKey,
  getPreviousDailyDate,
} from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";

export type StreakRecord = {
  streak: number;
  /** Best consecutive-day streak ever reached for this mode. */
  highestStreak: number;
  lastCompletedDayKey: string | null;
};

const STORAGE_KEY = "digidle-streak";

const defaultRecord = (): StreakRecord => ({
  streak: 0,
  highestStreak: 0,
  lastCompletedDayKey: null,
});

function getYesterdayDayKey(from = new Date()): string {
  return getDailyDayKey(getPreviousDailyDate(from));
}

function loadAllStreaks(): Record<GameMode, StreakRecord> {
  if (typeof window === "undefined") {
    return { classic: defaultRecord(), digivolutionpath: defaultRecord() };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { classic: defaultRecord(), digivolutionpath: defaultRecord() };
    }

    const parsed = JSON.parse(raw) as Partial<
      Record<GameMode, Partial<StreakRecord>>
    >;

    const readMode = (mode: GameMode): StreakRecord => {
      const stored = parsed[mode];
      const streak =
        typeof stored?.streak === "number" && stored.streak >= 0
          ? stored.streak
          : 0;
      const storedHighest =
        typeof stored?.highestStreak === "number" && stored.highestStreak >= 0
          ? stored.highestStreak
          : 0;
      return {
        streak,
        // Seed from current streak so existing players keep their peak.
        highestStreak: Math.max(storedHighest, streak),
        lastCompletedDayKey:
          typeof stored?.lastCompletedDayKey === "string"
            ? stored.lastCompletedDayKey
            : null,
      };
    };

    return {
      classic: readMode("classic"),
      digivolutionpath: readMode("digivolutionpath"),
    };
  } catch {
    return { classic: defaultRecord(), digivolutionpath: defaultRecord() };
  }
}

function saveAllStreaks(records: Record<GameMode, StreakRecord>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function isDailyPuzzleAnswer(mode: GameMode, answerId: number): boolean {
  return answerId === getDailyAnswerForMode(mode).id;
}

/** Streak shown in the UI; resets to 0 if the player missed a calendar day. */
export function getDisplayStreak(mode: GameMode, from = new Date()): number {
  const record = loadAllStreaks()[mode];
  const today = getDailyDayKey(from);
  const yesterday = getYesterdayDayKey(from);

  if (
    record.lastCompletedDayKey === today ||
    record.lastCompletedDayKey === yesterday
  ) {
    return record.streak;
  }

  return 0;
}

/** Best daily streak ever recorded for this mode (local). */
export function getHighestStreak(mode: GameMode): number {
  return loadAllStreaks()[mode].highestStreak;
}

/** Record a daily puzzle win and return the updated streak. */
export function recordDailyWin(mode: GameMode, from = new Date()): number {
  const today = getDailyDayKey(from);
  const yesterday = getYesterdayDayKey(from);
  const all = loadAllStreaks();
  const record = all[mode];

  if (record.lastCompletedDayKey === today) {
    return record.streak;
  }

  const streak =
    record.lastCompletedDayKey === yesterday ? record.streak + 1 : 1;

  all[mode] = {
    streak,
    highestStreak: Math.max(record.highestStreak, streak),
    lastCompletedDayKey: today,
  };
  saveAllStreaks(all);
  return streak;
}

export function notifyStreakUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("digidle-streak-updated"));
}
