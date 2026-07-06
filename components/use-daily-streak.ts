"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getDisplayStreak,
  isDailyPuzzleAnswer,
  notifyStreakUpdated,
  recordDailyWin,
} from "@/lib/daily-streak";
import type { GameMode } from "@/lib/game-session";
import type { PlayType } from "@/lib/play-type";
import { isDailyPlayType } from "@/lib/play-type";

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
  playType: PlayType,
): void {
  useEffect(() => {
    if (!isDailyPlayType(playType)) return;
    if (!won || !isDailyPuzzleAnswer(mode, answerId)) return;

    recordDailyWin(mode);
    notifyStreakUpdated();
  }, [mode, won, answerId, playType]);
}
