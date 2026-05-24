import { getDailyDayKey } from "@/lib/classic-game";
import { getPlayerId } from "@/lib/player-id";

export type PublicClassicStats = {
  dayKey: string;
  players: number;
  attempts: number;
  averageAttempts: number | null;
};

const SYNC_KEY = "digidle-classic-stats-sync";

type SyncState = {
  dayKey: string;
  reportedGuesses: number;
  reportedWin: boolean;
};

function readSyncState(): SyncState {
  const dayKey = getDailyDayKey();
  if (typeof window === "undefined") {
    return { dayKey, reportedGuesses: 0, reportedWin: false };
  }

  try {
    const raw = localStorage.getItem(SYNC_KEY);
    if (!raw) return { dayKey, reportedGuesses: 0, reportedWin: false };
    const parsed = JSON.parse(raw) as SyncState;
    if (parsed.dayKey !== dayKey) {
      return { dayKey, reportedGuesses: 0, reportedWin: false };
    }
    return parsed;
  } catch {
    return { dayKey, reportedGuesses: 0, reportedWin: false };
  }
}

function writeSyncState(state: SyncState): void {
  localStorage.setItem(SYNC_KEY, JSON.stringify(state));
}

async function postStatsEvent(
  event: "guess" | "win",
  attempts?: number,
): Promise<PublicClassicStats | null> {
  const playerId = getPlayerId();
  if (!playerId) return null;

  const response = await fetch("/api/stats/classic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerId, event, attempts }),
  });

  if (!response.ok) return null;
  return (await response.json()) as PublicClassicStats;
}

export async function fetchClassicStats(): Promise<PublicClassicStats | null> {
  const response = await fetch("/api/stats/classic", { cache: "no-store" });
  if (!response.ok) return null;
  return (await response.json()) as PublicClassicStats;
}

export async function syncClassicStats(
  guessCount: number,
  won: boolean,
): Promise<PublicClassicStats | null> {
  const state = readSyncState();
  let latest: PublicClassicStats | null = null;

  while (state.reportedGuesses < guessCount) {
    latest = await postStatsEvent("guess");
    if (!latest) break;
    state.reportedGuesses += 1;
  }

  if (won && !state.reportedWin && guessCount > 0) {
    latest = await postStatsEvent("win", guessCount);
    if (latest) {
      state.reportedWin = true;
    }
  }

  writeSyncState(state);
  return latest;
}

export function resetClassicStatsSync(): void {
  writeSyncState({
    dayKey: getDailyDayKey(),
    reportedGuesses: 0,
    reportedWin: false,
  });
}

export async function resetClassicStats(): Promise<PublicClassicStats | null> {
  const response = await fetch("/api/stats/classic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "reset" }),
  });

  resetClassicStatsSync();

  if (!response.ok) return null;
  return (await response.json()) as PublicClassicStats;
}
