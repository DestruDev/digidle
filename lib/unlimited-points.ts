import type { ClassicClueId } from "@/lib/classic-clues";
import type { DigivolutionPathClueId } from "@/lib/digivolution-path-clues";

export const UNLIMITED_STARTING_POINTS = 100;
export const UNLIMITED_WRONG_GUESS_COST = 5;
export const UNLIMITED_CORRECT_GUESS_REWARD = 60;
export const UNLIMITED_DISPLAY_CAP = 99_999;

export type UnlimitedHintId = ClassicClueId | DigivolutionPathClueId;

export const UNLIMITED_HINT_COSTS: Record<UnlimitedHintId, number> = {
  "signature-move": 15,
  silhouette: 15,
  description: 30,
  "first-letter": 60,
};

export type UnlimitedEconomy = {
  points: number;
  roundsWon: number;
  /** Highest score reached during this run (survives game over). */
  runBestScore: number;
  /** Highest streak reached during this run (survives game over). */
  runBestStreak: number;
  purchasedHints: UnlimitedHintId[];
  gameOver: boolean;
};

export function createUnlimitedEconomy(): UnlimitedEconomy {
  return {
    points: UNLIMITED_STARTING_POINTS,
    roundsWon: 0,
    runBestScore: UNLIMITED_STARTING_POINTS,
    runBestStreak: 0,
    purchasedHints: [],
    gameOver: false,
  };
}

function readNonNegInt(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

export function normalizeUnlimitedEconomy(
  value: Partial<UnlimitedEconomy> | null | undefined,
): UnlimitedEconomy {
  if (!value) return createUnlimitedEconomy();

  const purchasedHints = Array.isArray(value.purchasedHints)
    ? value.purchasedHints.filter(
        (id): id is UnlimitedHintId =>
          typeof id === "string" && id in UNLIMITED_HINT_COSTS,
      )
    : [];

  const points = readNonNegInt(value.points, UNLIMITED_STARTING_POINTS);
  const roundsWon = readNonNegInt(value.roundsWon, 0);

  return {
    points,
    roundsWon,
    runBestScore: Math.max(
      readNonNegInt(value.runBestScore, points),
      points,
    ),
    runBestStreak: Math.max(
      readNonNegInt(value.runBestStreak, roundsWon),
      roundsWon,
    ),
    purchasedHints,
    gameOver: Boolean(value.gameOver),
  };
}

export function getUnlimitedHintCost(hintId: UnlimitedHintId): number {
  return UNLIMITED_HINT_COSTS[hintId];
}

export function hasPurchasedUnlimitedHint(
  economy: UnlimitedEconomy,
  hintId: UnlimitedHintId,
): boolean {
  return economy.purchasedHints.includes(hintId);
}

export function canAffordUnlimitedHint(
  economy: UnlimitedEconomy,
  hintId: UnlimitedHintId,
): boolean {
  if (economy.gameOver) return false;
  if (hasPurchasedUnlimitedHint(economy, hintId)) return true;
  return economy.points >= getUnlimitedHintCost(hintId);
}

export function formatUnlimitedPoints(points: number): string {
  if (points > UNLIMITED_DISPLAY_CAP) return "99,999+";
  return points.toLocaleString("en-US");
}

function withRunPeaks(
  economy: UnlimitedEconomy,
  points: number,
  streak: number,
): Pick<UnlimitedEconomy, "runBestScore" | "runBestStreak"> {
  return {
    runBestScore: Math.max(economy.runBestScore, points),
    runBestStreak: Math.max(economy.runBestStreak, streak),
  };
}

export function applyUnlimitedWrongGuess(
  economy: UnlimitedEconomy,
): UnlimitedEconomy {
  if (economy.gameOver) return economy;
  const nextPoints = economy.points - UNLIMITED_WRONG_GUESS_COST;
  const wentBelowZero = nextPoints < 0;
  const points = Math.max(0, nextPoints);
  const roundsWon = wentBelowZero ? 0 : economy.roundsWon;
  return {
    ...economy,
    points,
    roundsWon,
    // Keep run peaks from before the wipe (score before this guess, streak before clear).
    ...withRunPeaks(economy, economy.points, economy.roundsWon),
    gameOver: wentBelowZero,
  };
}

/** Award win points and mark game over if balance is still ≤ 0 after the reward. */
export function applyUnlimitedCorrectGuess(
  economy: UnlimitedEconomy,
): UnlimitedEconomy {
  if (economy.gameOver) return economy;

  const points = economy.points + UNLIMITED_CORRECT_GUESS_REWARD;
  const roundsWon = economy.roundsWon + 1;
  return {
    ...economy,
    points,
    roundsWon,
    ...withRunPeaks(economy, points, roundsWon),
    gameOver: points <= 0,
  };
}

export function purchaseUnlimitedHint(
  economy: UnlimitedEconomy,
  hintId: UnlimitedHintId,
): UnlimitedEconomy {
  if (economy.gameOver) return economy;
  if (hasPurchasedUnlimitedHint(economy, hintId)) return economy;

  const cost = getUnlimitedHintCost(hintId);
  if (economy.points < cost) return economy;

  const points = economy.points - cost;
  return {
    ...economy,
    points,
    purchasedHints: [...economy.purchasedHints, hintId],
    ...withRunPeaks(economy, points, economy.roundsWon),
  };
}

/** Clear round-local purchases; keep wallet + streak. No-op if game over. */
export function beginUnlimitedNextRound(
  economy: UnlimitedEconomy,
): UnlimitedEconomy {
  if (economy.gameOver) return economy;
  return {
    ...economy,
    purchasedHints: [],
  };
}
