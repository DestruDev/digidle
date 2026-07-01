"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getDisplayStreak,
  isDailyPuzzleAnswer,
  notifyStreakUpdated,
  recordDailyWin,
} from "@/lib/daily-streak";
import type { GameMode } from "@/lib/game-session";

export function useDailyStreak(mode: GameMode): number {
  const [streak, setStreak] = useState(0);

  const refresh = useCallback(() => {
    setStreak(getDisplayStreak(mode));
  }, [mode]);

  useEffect(() => {
    refresh();

    window.addEventListener("digidle-streak-updated", refresh);
    return () => window.removeEventListener("digidle-streak-updated", refresh);
  }, [refresh]);

  return streak;
}

export function useDailyStreakSync(
  mode: GameMode,
  won: boolean,
  answerId: number,
): void {
  useEffect(() => {
    if (!won || !isDailyPuzzleAnswer(mode, answerId)) return;

    recordDailyWin(mode);
    notifyStreakUpdated();
  }, [mode, won, answerId]);
}
