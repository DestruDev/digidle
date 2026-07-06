import { getDailyAnswerForMode, getDailyDayKey } from "@/lib/classic-game";
import { DEV_OPTIONS_ENABLED } from "@/lib/dev-options";
import type { GameMode } from "@/lib/game-session";
import type { PlayType } from "@/lib/play-type";
import { isDailyPlayType } from "@/lib/play-type";
import { getPlayerId } from "@/lib/player-id";

export type PublicClassicStats = {
  dayKey: string;
  players: number;
  attempts: number;
  averageAttempts: number | null;
  storage?: "redis" | "file" | "unavailable";
  storageMessage?: string;
};

export function shouldTrackDailyStats(
  mode: GameMode,
  answerId: number,
  playType: PlayType,
): boolean {
  if (!isDailyPlayType(playType)) return false;

  return (
    answerId === getDailyAnswerForMode(mode).id || DEV_OPTIONS_ENABLED
  );
}

type SyncState = {
  dayKey: string;
  reportedGuesses: number;
  reportedWin: boolean;
};

function syncStorageKey(mode: GameMode): string {
  return `digidle-stats-sync-${mode}`;
}

function readSyncState(mode: GameMode): SyncState {
  const dayKey = getDailyDayKey();
  if (typeof window === "undefined") {
    return { dayKey, reportedGuesses: 0, reportedWin: false };
  }

  try {
    const raw = localStorage.getItem(syncStorageKey(mode));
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

function writeSyncState(mode: GameMode, state: SyncState): void {
  localStorage.setItem(syncStorageKey(mode), JSON.stringify(state));
}

async function postStatsEvent(
  mode: GameMode,
  event: "guess" | "win",
  attempts?: number,
): Promise<PublicClassicStats | null> {
  const playerId = getPlayerId();
  if (!playerId) return null;

  const response = await fetch("/api/stats/classic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, playerId, event, attempts }),
    cache: "no-store",
  });

  if (!response.ok) return null;
  return (await response.json()) as PublicClassicStats;
}

export async function fetchClassicStats(
  mode: GameMode,
): Promise<PublicClassicStats | null> {
  const response = await fetch(
    `/api/stats/classic?mode=${encodeURIComponent(mode)}`,
    { cache: "no-store" },
  );
  if (!response.ok) return null;
  return (await response.json()) as PublicClassicStats;
}

export async function syncClassicStats(
  mode: GameMode,
  guessCount: number,
  won: boolean,
): Promise<PublicClassicStats | null> {
  const state = readSyncState(mode);
  let latest: PublicClassicStats | null = null;

  while (state.reportedGuesses < guessCount) {
    latest = await postStatsEvent(mode, "guess");
    if (!latest) break;
    state.reportedGuesses += 1;
  }

  if (won && !state.reportedWin && guessCount > 0) {
    latest = await postStatsEvent(mode, "win", guessCount);
    if (latest) {
      state.reportedWin = true;
    }
  }

  writeSyncState(mode, state);
  return latest;
}

export function resetClassicStatsSync(mode: GameMode): void {
  writeSyncState(mode, {
    dayKey: getDailyDayKey(),
    reportedGuesses: 0,
    reportedWin: false,
  });
}

export async function resetClassicStats(
  mode: GameMode,
): Promise<PublicClassicStats | null> {
  const response = await fetch("/api/stats/classic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, event: "reset" }),
    cache: "no-store",
  });

  resetClassicStatsSync(mode);

  if (!response.ok) return null;
  return (await response.json()) as PublicClassicStats;
}
