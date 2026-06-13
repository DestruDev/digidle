import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import type { GameMode } from "@/lib/game-session";

export type DayStatsRecord = {
  players: string[];
  wonPlayers: string[];
  totalAttempts: number;
  winAttemptSum: number;
};

export function emptyDayRecord(): DayStatsRecord {
  return {
    players: [],
    wonPlayers: [],
    totalAttempts: 0,
    winAttemptSum: 0,
  };
}

function statsKeyPrefix(dayKey: string, mode: GameMode): string {
  return `digidle:stats:${dayKey}:${mode}`;
}

function getRedisEnv(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ??
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ??
    process.env.KV_REST_API_TOKEN?.trim();

  if (!url || !token) return null;
  return { url, token };
}

let redisClient: Redis | null = null;

function getRedisClient(): Redis {
  if (redisClient) return redisClient;

  const env = getRedisEnv();
  if (!env) {
    throw new Error("Redis is not configured");
  }

  redisClient = new Redis({ url: env.url, token: env.token });
  return redisClient;
}

function hasRedisEnv(): boolean {
  return getRedisEnv() !== null;
}

export type StatsStorageBackend = "redis" | "file" | "unavailable";

export class StatsStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StatsStorageError";
  }
}

function isVercelRuntime(): boolean {
  return process.env.VERCEL === "1";
}

export function getStatsStorageBackend(): StatsStorageBackend {
  if (hasRedisEnv()) return "redis";
  if (isVercelRuntime()) return "unavailable";
  return "file";
}

function assertStatsStorageAvailable(): void {
  if (getStatsStorageBackend() === "unavailable") {
    throw new StatsStorageError(
      "Daily stats require Upstash Redis on Vercel. Add a Redis database in your Vercel project storage settings, then redeploy.",
    );
  }
}

async function readRedisDayStats(
  dayKey: string,
  mode: GameMode,
): Promise<DayStatsRecord> {
  const redis = getRedisClient();
  const prefix = statsKeyPrefix(dayKey, mode);

  const [players, wonPlayers, totalAttempts, winAttemptSum] = await Promise.all([
    redis.smembers(`${prefix}:players`),
    redis.smembers(`${prefix}:wonPlayers`),
    redis.get<number>(`${prefix}:totalAttempts`),
    redis.get<number>(`${prefix}:winAttemptSum`),
  ]);

  return {
    players: (players as string[] | null) ?? [],
    wonPlayers: (wonPlayers as string[] | null) ?? [],
    totalAttempts: totalAttempts ?? 0,
    winAttemptSum: winAttemptSum ?? 0,
  };
}

const STATS_FILE = path.join(process.cwd(), "data", "daily-classic-stats.json");

type DayStatsByMode = Record<GameMode, DayStatsRecord>;

function isLegacyDayRecord(value: unknown): value is DayStatsRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "totalAttempts" in value &&
    !("classic" in value)
  );
}

function emptyDayByMode(): DayStatsByMode {
  return {
    classic: emptyDayRecord(),
    digivolutionpath: emptyDayRecord(),
  };
}

async function readAllFileStats(): Promise<Record<string, unknown>> {
  try {
    const raw = await fs.readFile(STATS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed ?? {};
  } catch {
    return {};
  }
}

async function writeAllFileStats(data: Record<string, unknown>): Promise<void> {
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

async function readFileDayStats(
  dayKey: string,
  mode: GameMode,
): Promise<DayStatsRecord> {
  const all = await readAllFileStats();
  return getDayByMode(all, dayKey)[mode];
}

async function writeFileDayStats(
  dayKey: string,
  mode: GameMode,
  day: DayStatsRecord,
): Promise<void> {
  const all = await readAllFileStats();
  const dayByMode = getDayByMode(all, dayKey);
  dayByMode[mode] = day;
  all[dayKey] = dayByMode;
  await writeAllFileStats(all);
}

export async function getStoredDayStats(
  dayKey: string,
  mode: GameMode,
): Promise<DayStatsRecord> {
  assertStatsStorageAvailable();
  if (hasRedisEnv()) {
    return readRedisDayStats(dayKey, mode);
  }
  return readFileDayStats(dayKey, mode);
}

export async function recordStoredGuess(
  dayKey: string,
  mode: GameMode,
  playerId: string,
): Promise<DayStatsRecord> {
  assertStatsStorageAvailable();
  if (hasRedisEnv()) {
    const redis = getRedisClient();
    const prefix = statsKeyPrefix(dayKey, mode);

    await redis.sadd(`${prefix}:players`, playerId);
    await redis.incr(`${prefix}:totalAttempts`);

    return readRedisDayStats(dayKey, mode);
  }

  const day = await readFileDayStats(dayKey, mode);
  if (!day.players.includes(playerId)) {
    day.players.push(playerId);
  }
  day.totalAttempts += 1;
  await writeFileDayStats(dayKey, mode, day);
  return day;
}

export async function recordStoredWin(
  dayKey: string,
  mode: GameMode,
  playerId: string,
  attempts: number,
): Promise<DayStatsRecord> {
  assertStatsStorageAvailable();
  if (hasRedisEnv()) {
    const redis = getRedisClient();
    const prefix = statsKeyPrefix(dayKey, mode);
    const wonKey = `${prefix}:wonPlayers`;

    await redis.sadd(`${prefix}:players`, playerId);
    const added = await redis.sadd(wonKey, playerId);
    if (added > 0) {
      await redis.incrby(`${prefix}:winAttemptSum`, Math.max(1, attempts));
    }

    return readRedisDayStats(dayKey, mode);
  }

  const day = await readFileDayStats(dayKey, mode);
  if (!day.players.includes(playerId)) {
    day.players.push(playerId);
  }
  if (!day.wonPlayers.includes(playerId)) {
    day.wonPlayers.push(playerId);
    day.winAttemptSum += Math.max(1, attempts);
  }
  await writeFileDayStats(dayKey, mode, day);
  return day;
}

export async function resetStoredDayStats(
  dayKey: string,
  mode: GameMode,
): Promise<DayStatsRecord> {
  assertStatsStorageAvailable();
  if (hasRedisEnv()) {
    const redis = getRedisClient();
    const prefix = statsKeyPrefix(dayKey, mode);
    await redis.del(
      `${prefix}:players`,
      `${prefix}:wonPlayers`,
      `${prefix}:totalAttempts`,
      `${prefix}:winAttemptSum`,
    );
    return emptyDayRecord();
  }

  const day = emptyDayRecord();
  await writeFileDayStats(dayKey, mode, day);
  return day;
}
