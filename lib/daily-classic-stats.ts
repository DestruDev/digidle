import { promises as fs } from "fs";
import path from "path";
import { getDailyDayKey } from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";

export type DayStatsRecord = {
  players: string[];
  wonPlayers: string[];
  totalAttempts: number;
  winAttemptSum: number;
};

export type PublicClassicStats = {
  dayKey: string;
  players: number;
  attempts: number;
  averageAttempts: number | null;
};

type DayStatsByMode = Record<GameMode, DayStatsRecord>;

const STATS_FILE = path.join(process.cwd(), "data", "daily-classic-stats.json");

function emptyDayRecord(): DayStatsRecord {
  return {
    players: [],
    wonPlayers: [],
    totalAttempts: 0,
    winAttemptSum: 0,
  };
}

function emptyDayByMode(): DayStatsByMode {
  return {
    classic: emptyDayRecord(),
    digivolutionpath: emptyDayRecord(),
  };
}

function isLegacyDayRecord(value: unknown): value is DayStatsRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "totalAttempts" in value &&
    !("classic" in value)
  );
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
  };
}

async function readAllStats(): Promise<Record<string, unknown>> {
  try {
    const raw = await fs.readFile(STATS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed ?? {};
  } catch {
    return {};
  }
}

async function writeAllStats(data: Record<string, unknown>): Promise<void> {
  await fs.mkdir(path.dirname(STATS_FILE), { recursive: true });
  await fs.writeFile(STATS_FILE, JSON.stringify(data, null, 2), "utf8");
}

function getDayByMode(all: Record<string, unknown>, dayKey: string): DayStatsByMode {
  const stored = all[dayKey];
  if (!stored) return emptyDayByMode();
  if (isLegacyDayRecord(stored)) {
    return { classic: stored, digivolutionpath: emptyDayRecord() };
  }
  const modes = stored as Partial<DayStatsByMode>;
  return {
    classic: modes.classic ?? emptyDayRecord(),
    digivolutionpath: modes.digivolutionpath ?? emptyDayRecord(),
  };
}

function getModeRecord(
  all: Record<string, unknown>,
  dayKey: string,
  mode: GameMode,
): DayStatsRecord {
  return getDayByMode(all, dayKey)[mode];
}

export async function getClassicStatsForToday(
  mode: GameMode,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  return toPublicStats(dayKey, getModeRecord(all, dayKey, mode));
}

export async function recordClassicGuess(
  mode: GameMode,
  playerId: string,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  const dayByMode = getDayByMode(all, dayKey);
  const day = dayByMode[mode];

  if (!day.players.includes(playerId)) {
    day.players.push(playerId);
  }
  day.totalAttempts += 1;

  all[dayKey] = dayByMode;
  await writeAllStats(all);
  return toPublicStats(dayKey, day);
}

export async function recordClassicWin(
  mode: GameMode,
  playerId: string,
  attempts: number,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  const dayByMode = getDayByMode(all, dayKey);
  const day = dayByMode[mode];

  if (!day.players.includes(playerId)) {
    day.players.push(playerId);
  }
  if (!day.wonPlayers.includes(playerId)) {
    day.wonPlayers.push(playerId);
    day.winAttemptSum += Math.max(1, attempts);
  }

  all[dayKey] = dayByMode;
  await writeAllStats(all);
  return toPublicStats(dayKey, day);
}

export async function resetClassicStatsForToday(
  mode: GameMode,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  const dayByMode = getDayByMode(all, dayKey);
  dayByMode[mode] = emptyDayRecord();
  all[dayKey] = dayByMode;
  await writeAllStats(all);
  return toPublicStats(dayKey, dayByMode[mode]);
}
