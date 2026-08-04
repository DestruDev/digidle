import { promises as fs } from "fs";
import path from "path";
import { Redis as UpstashRedis } from "@upstash/redis";
import { createClient, type RedisClientType } from "redis";
import type { GameMode } from "@/lib/game-session";

export type DayStatsRecord = {
  players: string[];
  wonPlayers: string[];
  totalAttempts: number;
  winAttemptSum: number;
};

export type StatsStorageBackend = "redis" | "file" | "unavailable";

export class StatsStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StatsStorageError";
  }
}

export function emptyDayRecord(): DayStatsRecord {
  return {
    players: [],
    wonPlayers: [],
    totalAttempts: 0,
    winAttemptSum: 0,
  };
}

type RemoteStatsBackend = "upstash" | "redis-url";

function statsKeyPrefix(dayKey: string, mode: GameMode): string {
  return `digidle:stats:${dayKey}:${mode}`;
}

function getUpstashEnv(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ??
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ??
    process.env.KV_REST_API_TOKEN?.trim();

  if (!url || !token) return null;
  return { url, token };
}

function getRedisUrl(): string | null {
  return process.env.REDIS_URL?.trim() ?? null;
}

function getRemoteStatsBackend(): RemoteStatsBackend | null {
  if (getUpstashEnv()) return "upstash";
  if (getRedisUrl()) return "redis-url";
  return null;
}

function isVercelRuntime(): boolean {
  return process.env.VERCEL === "1";
}

export function getStatsStorageBackend(): StatsStorageBackend {
  if (getRemoteStatsBackend()) return "redis";
  if (isVercelRuntime()) return "unavailable";
  return "file";
}

function assertStatsStorageAvailable(): void {
  if (getStatsStorageBackend() === "unavailable") {
    throw new StatsStorageError(
      "Daily stats require a connected Redis database on Vercel. Link Redis or Upstash in project storage, then redeploy.",
    );
  }
}

let upstashClient: UpstashRedis | null = null;
let redisUrlClient: RedisClientType | null = null;
let redisUrlConnectPromise: Promise<RedisClientType> | null = null;

function getUpstashClient(): UpstashRedis {
  if (upstashClient) return upstashClient;

  const env = getUpstashEnv();
  if (!env) {
    throw new Error("Upstash Redis is not configured");
  }

  upstashClient = new UpstashRedis({ url: env.url, token: env.token });
  return upstashClient;
}

async function getRedisUrlClient(): Promise<RedisClientType> {
  if (redisUrlClient?.isOpen) return redisUrlClient;

  if (!redisUrlConnectPromise) {
    const url = getRedisUrl();
    if (!url) {
      throw new Error("REDIS_URL is not configured");
    }

    redisUrlConnectPromise = (async () => {
      const client = createClient({ url });
      client.on("error", () => {});
      await client.connect();
      redisUrlClient = client as RedisClientType;
      return redisUrlClient;
    })();
  }

  return redisUrlConnectPromise;
}

async function readRemoteDayStats(
  dayKey: string,
  mode: GameMode,
): Promise<DayStatsRecord> {
  const prefix = statsKeyPrefix(dayKey, mode);
  const backend = getRemoteStatsBackend();

  if (backend === "upstash") {
    const redis = getUpstashClient();
    const [players, wonPlayers, totalAttempts, winAttemptSum] =
      await Promise.all([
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

  const redis = await getRedisUrlClient();
  const [players, wonPlayers, totalAttemptsRaw, winAttemptSumRaw] =
    await Promise.all([
      redis.sMembers(`${prefix}:players`),
      redis.sMembers(`${prefix}:wonPlayers`),
      redis.get(`${prefix}:totalAttempts`),
      redis.get(`${prefix}:winAttemptSum`),
    ]);

  return {
    players: players ?? [],
    wonPlayers: wonPlayers ?? [],
    totalAttempts: totalAttemptsRaw ? Number(totalAttemptsRaw) : 0,
    winAttemptSum: winAttemptSumRaw ? Number(winAttemptSumRaw) : 0,
  };
}

async function recordRemoteGuess(
  dayKey: string,
  mode: GameMode,
  playerId: string,
): Promise<void> {
  const prefix = statsKeyPrefix(dayKey, mode);
  const backend = getRemoteStatsBackend();

  if (backend === "upstash") {
    const redis = getUpstashClient();
    await redis.sadd(`${prefix}:players`, playerId);
    await redis.incr(`${prefix}:totalAttempts`);
    return;
  }

  const redis = await getRedisUrlClient();
  await redis.sAdd(`${prefix}:players`, playerId);
  await redis.incr(`${prefix}:totalAttempts`);
}

async function recordRemoteWin(
  dayKey: string,
  mode: GameMode,
  playerId: string,
  attempts: number,
): Promise<void> {
  const prefix = statsKeyPrefix(dayKey, mode);
  const wonKey = `${prefix}:wonPlayers`;
  const backend = getRemoteStatsBackend();

  if (backend === "upstash") {
    const redis = getUpstashClient();
    await redis.sadd(`${prefix}:players`, playerId);
    const added = await redis.sadd(wonKey, playerId);
    if (added > 0) {
      await redis.incrby(`${prefix}:winAttemptSum`, Math.max(1, attempts));
    }
    return;
  }

  const redis = await getRedisUrlClient();
  await redis.sAdd(`${prefix}:players`, playerId);
  const added = await redis.sAdd(wonKey, playerId);
  if (added > 0) {
    await redis.incrBy(`${prefix}:winAttemptSum`, Math.max(1, attempts));
  }
}

async function resetRemoteDayStats(
  dayKey: string,
  mode: GameMode,
): Promise<void> {
  const prefix = statsKeyPrefix(dayKey, mode);
  const keys = [
    `${prefix}:players`,
    `${prefix}:wonPlayers`,
    `${prefix}:totalAttempts`,
    `${prefix}:winAttemptSum`,
  ];
  const backend = getRemoteStatsBackend();

  if (backend === "upstash") {
    const redis = getUpstashClient();
    await redis.del(...keys);
    return;
  }

  const redis = await getRedisUrlClient();
  await redis.del(keys);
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
  if (getRemoteStatsBackend()) {
    return readRemoteDayStats(dayKey, mode);
  }
  return readFileDayStats(dayKey, mode);
}

export async function recordStoredGuess(
  dayKey: string,
  mode: GameMode,
  playerId: string,
): Promise<DayStatsRecord> {
  assertStatsStorageAvailable();
  if (getRemoteStatsBackend()) {
    await recordRemoteGuess(dayKey, mode, playerId);
    return readRemoteDayStats(dayKey, mode);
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
  if (getRemoteStatsBackend()) {
    await recordRemoteWin(dayKey, mode, playerId, attempts);
    return readRemoteDayStats(dayKey, mode);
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
  if (getRemoteStatsBackend()) {
    await resetRemoteDayStats(dayKey, mode);
    return emptyDayRecord();
  }

  const day = emptyDayRecord();
  await writeFileDayStats(dayKey, mode, day);
  return day;
}

function unlimitedPlayersKey(dayKey: string, mode: GameMode): string {
  return `digidle:stats:unlimited:${dayKey}:${mode}:players`;
}

const UNLIMITED_STATS_FILE = path.join(
  process.cwd(),
  "data",
  "unlimited-stats.json",
);

type UnlimitedDayPlayers = Record<GameMode, { players: string[] }>;
type UnlimitedFileStats = Record<string, UnlimitedDayPlayers>;

function emptyUnlimitedDayPlayers(): UnlimitedDayPlayers {
  return {
    classic: { players: [] },
    digivolutionpath: { players: [] },
  };
}

function readUnlimitedDayPlayers(
  all: UnlimitedFileStats,
  dayKey: string,
): UnlimitedDayPlayers {
  const stored = all[dayKey];
  if (!stored || typeof stored !== "object") {
    return emptyUnlimitedDayPlayers();
  }

  return {
    classic: {
      players: Array.isArray(stored.classic?.players)
        ? stored.classic.players.filter((id) => typeof id === "string")
        : [],
    },
    digivolutionpath: {
      players: Array.isArray(stored.digivolutionpath?.players)
        ? stored.digivolutionpath.players.filter((id) => typeof id === "string")
        : [],
    },
  };
}

async function readUnlimitedFileStats(): Promise<UnlimitedFileStats> {
  try {
    const raw = await fs.readFile(UNLIMITED_STATS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    // Ignore legacy cumulative (non-day-keyed) files; counts restart per day.
    if (
      parsed &&
      typeof parsed === "object" &&
      ("classic" in parsed || "digivolutionpath" in parsed) &&
      !Object.keys(parsed).some((key) => /^\d{4}-\d{2}-\d{2}$/.test(key))
    ) {
      return {};
    }
    return parsed as UnlimitedFileStats;
  } catch {
    return {};
  }
}

async function writeUnlimitedFileStats(data: UnlimitedFileStats): Promise<void> {
  await fs.mkdir(path.dirname(UNLIMITED_STATS_FILE), { recursive: true });
  await fs.writeFile(UNLIMITED_STATS_FILE, JSON.stringify(data, null, 2), "utf8");
}

async function getRemoteUnlimitedPlayerCount(
  dayKey: string,
  mode: GameMode,
): Promise<number> {
  const key = unlimitedPlayersKey(dayKey, mode);
  const backend = getRemoteStatsBackend();

  if (backend === "upstash") {
    const redis = getUpstashClient();
    return (await redis.scard(key)) ?? 0;
  }

  const redis = await getRedisUrlClient();
  return redis.sCard(key);
}

async function recordRemoteUnlimitedPlayer(
  dayKey: string,
  mode: GameMode,
  playerId: string,
): Promise<number> {
  const key = unlimitedPlayersKey(dayKey, mode);
  const backend = getRemoteStatsBackend();

  if (backend === "upstash") {
    const redis = getUpstashClient();
    await redis.sadd(key, playerId);
    return (await redis.scard(key)) ?? 0;
  }

  const redis = await getRedisUrlClient();
  await redis.sAdd(key, playerId);
  return redis.sCard(key);
}

export async function getStoredUnlimitedPlayerCount(
  dayKey: string,
  mode: GameMode,
): Promise<number> {
  assertStatsStorageAvailable();
  if (getRemoteStatsBackend()) {
    return getRemoteUnlimitedPlayerCount(dayKey, mode);
  }

  const all = await readUnlimitedFileStats();
  return readUnlimitedDayPlayers(all, dayKey)[mode].players.length;
}

export async function recordStoredUnlimitedPlayer(
  dayKey: string,
  mode: GameMode,
  playerId: string,
): Promise<number> {
  assertStatsStorageAvailable();
  if (getRemoteStatsBackend()) {
    return recordRemoteUnlimitedPlayer(dayKey, mode, playerId);
  }

  const all = await readUnlimitedFileStats();
  const day = readUnlimitedDayPlayers(all, dayKey);
  if (!day[mode].players.includes(playerId)) {
    day[mode].players.push(playerId);
    all[dayKey] = day;
    await writeUnlimitedFileStats(all);
  }
  return day[mode].players.length;
}
