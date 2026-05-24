import { promises as fs } from "fs";
import path from "path";
import { getDailyDayKey } from "@/lib/classic-game";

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

const STATS_FILE = path.join(process.cwd(), "data", "daily-classic-stats.json");

function emptyDayRecord(): DayStatsRecord {
  return {
    players: [],
    wonPlayers: [],
    totalAttempts: 0,
    winAttemptSum: 0,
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
  };
}

async function readAllStats(): Promise<Record<string, DayStatsRecord>> {
  try {
    const raw = await fs.readFile(STATS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, DayStatsRecord>;
    return parsed ?? {};
  } catch {
    return {};
  }
}

async function writeAllStats(data: Record<string, DayStatsRecord>): Promise<void> {
  await fs.mkdir(path.dirname(STATS_FILE), { recursive: true });
  await fs.writeFile(STATS_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function getClassicStatsForToday(): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  const day = all[dayKey] ?? emptyDayRecord();
  return toPublicStats(dayKey, day);
}

export async function recordClassicGuess(playerId: string): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  const day = all[dayKey] ?? emptyDayRecord();

  if (!day.players.includes(playerId)) {
    day.players.push(playerId);
  }
  day.totalAttempts += 1;

  all[dayKey] = day;
  await writeAllStats(all);
  return toPublicStats(dayKey, day);
}

export async function recordClassicWin(
  playerId: string,
  attempts: number,
): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  const day = all[dayKey] ?? emptyDayRecord();

  if (!day.players.includes(playerId)) {
    day.players.push(playerId);
  }
  if (!day.wonPlayers.includes(playerId)) {
    day.wonPlayers.push(playerId);
    day.winAttemptSum += Math.max(1, attempts);
  }

  all[dayKey] = day;
  await writeAllStats(all);
  return toPublicStats(dayKey, day);
}

export async function resetClassicStatsForToday(): Promise<PublicClassicStats> {
  const dayKey = getDailyDayKey();
  const all = await readAllStats();
  all[dayKey] = emptyDayRecord();
  await writeAllStats(all);
  return toPublicStats(dayKey, all[dayKey]);
}
