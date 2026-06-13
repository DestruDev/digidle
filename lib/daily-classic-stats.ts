import { getDailyDayKey } from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";
import {
  emptyDayRecord,
  getStatsStorageBackend,
  getStoredDayStats,
  recordStoredGuess,
  recordStoredWin,
  resetStoredDayStats,
  StatsStorageError,
  type DayStatsRecord,
  type StatsStorageBackend,
} from "@/lib/stats-store";

export type { DayStatsRecord, StatsStorageBackend };

export type PublicClassicStats = {
  dayKey: string;
  players: number;
  attempts: number;
  averageAttempts: number | null;
  storage: StatsStorageBackend;
  storageMessage?: string;
};

function emptyPublicStats(
  dayKey: string,
  storage: StatsStorageBackend,
  storageMessage?: string,
): PublicClassicStats {
  return {
    dayKey,
    players: 0,
    attempts: 0,
    averageAttempts: null,
    storage,
    storageMessage,
  };
}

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
    storage: getStatsStorageBackend(),
  };
}

export async function getClassicStatsForToday(
  mode: GameMode,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  try {
    const day = await getStoredDayStats(dayKey, mode);
    return toPublicStats(dayKey, day);
  } catch (error) {
    if (error instanceof StatsStorageError) {
      return emptyPublicStats(
        dayKey,
        "unavailable",
        error.message,
      );
    }
    throw error;
  }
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
