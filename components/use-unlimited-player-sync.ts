"use client";

import { useEffect } from "react";
import type { GameMode } from "@/lib/game-session";
import { syncUnlimitedPlayer } from "@/lib/unlimited-stats-client";
import { notifyUnlimitedStatsUpdated } from "@/lib/unlimited-stats";

/** Registers this player for Unlimited once they've made at least one guess. */
export function useUnlimitedPlayerSync(
  mode: GameMode,
  guessCount: number,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled || guessCount === 0) return;

    void syncUnlimitedPlayer(mode).then(() => {
      notifyUnlimitedStatsUpdated();
    });
  }, [mode, guessCount, enabled]);
}
