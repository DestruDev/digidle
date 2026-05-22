import { digimonList, type Digimon } from "@/lib/digimon";

export type GuessResult = {
  guess: Digimon;
  correct: {
    name: boolean;
    stage: boolean;
    attribute: boolean;
    type: boolean;
    personality: boolean;
  };
};

function dateSeed(date: Date): number {
  const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash;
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
  return {
    guess,
    correct: {
      name: guess.id === answer.id,
      stage: guess.stage === answer.stage,
      attribute: guess.attribute === answer.attribute,
      type: guess.type === answer.type,
      personality: guess.personality === answer.personality,
    },
  };
}
