import {
  digimonList,
  traitsWithoutTypeMatch,
  type Digimon,
} from "@/lib/digimon";
import { elementsMatch } from "@/lib/digimon-elements";

/** Evolution order for generation higher/lower hints. */
export const STAGE_ORDER = [
  "In-Training I",
  "In-Training II",
  "Rookie",
  "Champion",
  "Armor",
  "Hybrid",
  "Ultimate",
  "Mega",
  "Mega +",
] as const;

export type StageHint = "higher" | "lower";

export type GuessResult = {
  guess: Digimon;
  correct: {
    name: boolean;
    stage: boolean;
    attribute: boolean;
    elements: boolean;
    type: boolean;
    personality: boolean;
    traitsWithoutType: boolean;
  };
  /** Wrong Digimon, but every compared field matches the answer. */
  identicalElements?: boolean;
  /** Set when generation is wrong: target is above or below the guess. */
  stageHint: StageHint | null;
};

function stageRank(stage: string): number {
  return STAGE_ORDER.indexOf(stage as (typeof STAGE_ORDER)[number]);
}

const STAGES_WITHOUT_DIRECTION_HINT = new Set(["Armor", "Hybrid"]);

export function getStageHint(
  guessStage: string,
  answerStage: string,
): StageHint | null {
  // No arrow when target or guess is Armor/Hybrid (side evolution branches).
  if (
    STAGES_WITHOUT_DIRECTION_HINT.has(answerStage) ||
    STAGES_WITHOUT_DIRECTION_HINT.has(guessStage)
  ) {
    return null;
  }
  const guessRank = stageRank(guessStage);
  const answerRank = stageRank(answerStage);
  if (guessRank === -1 || answerRank === -1 || guessRank === answerRank) {
    return null;
  }
  return answerRank > guessRank ? "higher" : "lower";
}

function dateSeed(date: Date, salt = ""): number {
  const key = `${getDailyDayKey(date)}:${salt}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Mountain Time (America/Denver — MDT/MST with DST). */
export const DAILY_TIME_ZONE = "America/Denver";

/** First daily puzzle day (#1). Uses the same MDT calendar as getDailyDayKey. */
export const DAILY_PUZZLE_START_DAY_KEY = "2026-07-03";

/** Calendar day in the daily timezone, shared by answer selection and session reset. */
export function getDailyDayKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DAILY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Start of the next calendar day in the daily timezone. */
export function getNextDailyMidnight(from = new Date()): Date {
  const currentDayKey = getDailyDayKey(from);
  let lo = from.getTime() + 1;
  let hi = from.getTime() + 48 * 60 * 60 * 1000;

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (getDailyDayKey(new Date(mid)) === currentDayKey) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }

  return new Date(hi);
}

export function getMsUntilNextDailyDay(from = new Date()): number {
  return Math.max(0, getNextDailyMidnight(from).getTime() - from.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export type DailyPuzzleMode = "classic" | "digivolutionpath";

/** Deterministic daily target for a game mode (same for everyone that day). */
export function getDailyAnswerForMode(
  mode: DailyPuzzleMode,
  date = new Date(),
): Digimon {
  const index = dateSeed(date, mode) % digimonList.length;
  return digimonList[index];
}

/** Classic daily puzzle (alias for mode-specific picker). */
export function getDailyAnswer(date = new Date()): Digimon {
  return getDailyAnswerForMode("classic", date);
}

/** Any instant on the previous calendar day in the daily timezone. */
export function getPreviousDailyDate(from = new Date()): Date {
  const currentDayKey = getDailyDayKey(from);
  let t = from.getTime() - 1;

  while (getDailyDayKey(new Date(t)) === currentDayKey) {
    t -= 60 * 60 * 1000;
  }

  return new Date(t);
}

/** Yesterday's daily target for a game mode. */
export function getYesterdayDailyAnswerForMode(
  mode: DailyPuzzleMode,
  from = new Date(),
): Digimon {
  return getDailyAnswerForMode(mode, getPreviousDailyDate(from));
}

function parseDailyDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Puzzle number for a calendar day in the daily timezone (1-based from launch). */
export function getDailyPuzzleNumber(dayKey: string): number | null {
  const dayOffset = Math.round(
    (parseDailyDayKey(dayKey).getTime() -
      parseDailyDayKey(DAILY_PUZZLE_START_DAY_KEY).getTime()) /
      (24 * 60 * 60 * 1000),
  );
  if (dayOffset < 0) return null;
  return dayOffset + 1;
}

/** Puzzle number for yesterday's daily puzzle. */
export function getYesterdayDailyPuzzleNumber(from = new Date()): number | null {
  return getDailyPuzzleNumber(getDailyDayKey(getPreviousDailyDate(from)));
}

/** Random target (optionally avoid repeating the current one). */
export function getRandomAnswer(excludeId?: number): Digimon {
  if (digimonList.length === 0) {
    throw new Error("digimonList is empty");
  }
  if (digimonList.length === 1) {
    return digimonList[0];
  }

  let picked = digimonList[Math.floor(Math.random() * digimonList.length)];
  while (excludeId !== undefined && picked.id === excludeId) {
    picked = digimonList[Math.floor(Math.random() * digimonList.length)];
  }
  return picked;
}

export function findDigimonByName(name: string): Digimon | undefined {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return undefined;
  return digimonList.find((d) => d.name.toLowerCase() === normalized);
}

export function hasIdenticalElements(guess: Digimon, answer: Digimon): boolean {
  if (guess.id === answer.id) return false;

  return (
    guess.stage === answer.stage &&
    guess.attribute === answer.attribute &&
    guess.type === answer.type &&
    guess.personality === answer.personality &&
    traitsWithoutTypeMatch(guess, answer)
  );
}

export function isIdenticalElementsGuess(result: GuessResult): boolean {
  if (result.identicalElements) return true;

  return (
    !result.correct.name &&
    result.correct.stage &&
    result.correct.attribute &&
    result.correct.type &&
    result.correct.personality &&
    result.correct.traitsWithoutType
  );
}

export function evaluateGuess(guess: Digimon, answer: Digimon): GuessResult {
  const stageCorrect = guess.stage === answer.stage;
  return {
    guess,
    correct: {
      name: guess.id === answer.id,
      stage: stageCorrect,
      attribute: guess.attribute === answer.attribute,
      elements: elementsMatch(guess, answer),
      type: guess.type === answer.type,
      personality: guess.personality === answer.personality,
      traitsWithoutType: traitsWithoutTypeMatch(guess, answer),
    },
    identicalElements: hasIdenticalElements(guess, answer),
    stageHint: stageCorrect
      ? null
      : getStageHint(guess.stage, answer.stage),
  };
}
