import { getDailyDayKey } from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";
import {
  getStatsStorageBackend,
  getStoredUnlimitedPlayerCount,
  recordStoredUnlimitedPlayer,
  StatsStorageError,
  type StatsStorageBackend,
} from "@/lib/stats-store";

export type PublicUnlimitedPlayers = {
  dayKey: string;
  players: number;
  storage: StatsStorageBackend;
  storageMessage?: string;
};

function emptyPublicPlayers(
  dayKey: string,
  storage: StatsStorageBackend,
  storageMessage?: string,
): PublicUnlimitedPlayers {
  return {
    dayKey,
    players: 0,
    storage,
    storageMessage,
  };
}

export async function getUnlimitedPlayersForMode(
  mode: GameMode,
): Promise<PublicUnlimitedPlayers> {
  const dayKey = getDailyDayKey();
  try {
    const players = await getStoredUnlimitedPlayerCount(dayKey, mode);
    return {
      dayKey,
      players,
      storage: getStatsStorageBackend(),
    };
  } catch (error) {
    if (error instanceof StatsStorageError) {
      return emptyPublicPlayers(dayKey, "unavailable", error.message);
    }
    throw error;
  }
}

export async function recordUnlimitedPlayer(
  mode: GameMode,
  playerId: string,
): Promise<PublicUnlimitedPlayers> {
  const dayKey = getDailyDayKey();
  const players = await recordStoredUnlimitedPlayer(dayKey, mode, playerId);
  return {
    dayKey,
    players,
    storage: getStatsStorageBackend(),
  };
}
