"use client";

import { useEffect } from "react";
import { notifyStatsUpdated } from "@/components/daily-stats-content";
import { syncClassicStats } from "@/lib/classic-stats-client";
import type { GameMode } from "@/lib/game-session";

export function useDailyStatsSync(
  mode: GameMode,
  guessCount: number,
  won: boolean,
  trackStats: boolean,
) {
  useEffect(() => {
    if (!trackStats || guessCount === 0) return;

    void syncClassicStats(mode, guessCount, won).then(() => {
      notifyStatsUpdated();
    });
  }, [mode, guessCount, won, trackStats]);
}
