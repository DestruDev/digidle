import type { GameMode } from "@/lib/game-session";
import {
  getStatsStorageBackend,
  getStoredUnlimitedPlayerCount,
  recordStoredUnlimitedPlayer,
  StatsStorageError,
  type StatsStorageBackend,
} from "@/lib/stats-store";

export type PublicUnlimitedPlayers = {
  players: number;
  storage: StatsStorageBackend;
  storageMessage?: string;
};

function emptyPublicPlayers(
  storage: StatsStorageBackend,
  storageMessage?: string,
): PublicUnlimitedPlayers {
  return {
    players: 0,
    storage,
    storageMessage,
  };
}

export async function getUnlimitedPlayersForMode(
  mode: GameMode,
): Promise<PublicUnlimitedPlayers> {
  try {
    const players = await getStoredUnlimitedPlayerCount(mode);
    return {
      players,
      storage: getStatsStorageBackend(),
    };
  } catch (error) {
    if (error instanceof StatsStorageError) {
      return emptyPublicPlayers("unavailable", error.message);
    }
    throw error;
  }
}

export async function recordUnlimitedPlayer(
  mode: GameMode,
  playerId: string,
): Promise<PublicUnlimitedPlayers> {
  const players = await recordStoredUnlimitedPlayer(mode, playerId);
  return {
    players,
    storage: getStatsStorageBackend(),
  };
}
