import type { Digimon } from "@/lib/digimon";
import { getRandomAnswer } from "@/lib/classic-game";

export type PathRelation = "correct" | "evolves-from" | "evolves-to" | "off-path";

export type DigivolutionPathGuess = {
  guess: Digimon;
  correct: boolean;
  relation: PathRelation;
};

export type DigivolutionPathSessionData = {
  evolvesFrom: string[];
  evolvesTo: string[];
};

export function getEvolutionNeighbors(digimon: Digimon): DigivolutionPathSessionData {
  return {
    evolvesFrom: digimon.evolvesFrom ?? [],
    evolvesTo: digimon.evolvesTo ?? [],
  };
}

export function createDigivolutionPathSessionFields(
  answer: Digimon,
): DigivolutionPathSessionData {
  return getEvolutionNeighbors(answer);
}

export function evaluateDigivolutionGuess(
  guess: Digimon,
  answer: Digimon,
  evolvesFrom: string[],
  evolvesTo: string[],
): DigivolutionPathGuess {
  if (guess.id === answer.id) {
    return { guess, correct: true, relation: "correct" };
  }

  const guessName = guess.name.toLowerCase();
  if (evolvesFrom.some((name) => name.toLowerCase() === guessName)) {
    return { guess, correct: false, relation: "evolves-from" };
  }
  if (evolvesTo.some((name) => name.toLowerCase() === guessName)) {
    return { guess, correct: false, relation: "evolves-to" };
  }

  return { guess, correct: false, relation: "off-path" };
}

export function getPathRelationLabel(relation: PathRelation): string {
  switch (relation) {
    case "correct":
      return "Correct!";
    case "evolves-from":
      return "Evolves into the answer";
    case "evolves-to":
      return "The answer evolves into this one";
    case "off-path":
      return "";
  }
}

export { getRandomAnswer };
