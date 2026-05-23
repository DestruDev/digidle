import { digimonList, type Digimon } from "@/lib/digimon";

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
    type: boolean;
    personality: boolean;
  };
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

function dateSeed(date: Date): number {
  const key = getUtcDayKey(date);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** UTC calendar day identifier, shared by daily answer selection and session reset. */
export function getUtcDayKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
}

/** Same daily answer for everyone on a given UTC day (swap logic later if needed). */
export function getDailyAnswer(date = new Date()): Digimon {
  const index = dateSeed(date) % digimonList.length;
  return digimonList[index];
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

export function evaluateGuess(guess: Digimon, answer: Digimon): GuessResult {
  const stageCorrect = guess.stage === answer.stage;
  return {
    guess,
    correct: {
      name: guess.id === answer.id,
      stage: stageCorrect,
      attribute: guess.attribute === answer.attribute,
      type: guess.type === answer.type,
      personality: guess.personality === answer.personality,
    },
    stageHint: stageCorrect
      ? null
      : getStageHint(guess.stage, answer.stage),
  };
}
