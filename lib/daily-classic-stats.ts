import { getDailyDayKey } from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";
import {
  emptyDayRecord,
  getStoredDayStats,
  recordStoredGuess,
  recordStoredWin,
  resetStoredDayStats,
  type DayStatsRecord,
} from "@/lib/stats-store";

export type { DayStatsRecord };

export type PublicClassicStats = {
  dayKey: string;
  players: number;
  attempts: number;
  averageAttempts: number | null;
};

function toPublicStats(dayKey: string, day: DayStatsRecord): PublicClassicStats {
  const winCount = day.wonPlayers.length;
  return {
    dayKey,
    players: day.players.length,
    attempts: day.totalAttempts,
    averageAttempts:
      winCount > 0
        ? Math.round((day.winAttemptSum / winCount) * 10) / 10
        : null,
  };
}

export async function getClassicStatsForToday(
  mode: GameMode,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const day = await getStoredDayStats(dayKey, mode);
  return toPublicStats(dayKey, day);
}

export async function recordClassicGuess(
  mode: GameMode,
  playerId: string,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const day = await recordStoredGuess(dayKey, mode, playerId);
  return toPublicStats(dayKey, day);
}

export async function recordClassicWin(
  mode: GameMode,
  playerId: string,
  attempts: number,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const day = await recordStoredWin(dayKey, mode, playerId, attempts);
  return toPublicStats(dayKey, day);
}

export async function resetClassicStatsForToday(
  mode: GameMode,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const day = await resetStoredDayStats(dayKey, mode);
  return toPublicStats(dayKey, day);
}

export { emptyDayRecord };
