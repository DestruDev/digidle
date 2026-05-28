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

/** Split revert-form neighbors between top/bottom tree tiers for display. */
export function getDigivolutionPathDisplayNeighbors(
  evolvesFrom: string[],
  evolvesTo: string[],
): DigivolutionPathSessionData {
  const toSet = new Set(evolvesTo.map((name) => name.toLowerCase()));
  const sharedSet = new Set(
    evolvesFrom
      .filter((name) => toSet.has(name.toLowerCase()))
      .map((name) => name.toLowerCase()),
  );

  if (sharedSet.size === 0) {
    return { evolvesFrom, evolvesTo };
  }

  const fromOnlyShared =
    evolvesFrom.length > 0 &&
    evolvesFrom.every((name) => sharedSet.has(name.toLowerCase()));

  if (fromOnlyShared) {
    // e.g. Jesmon (X Antibody): only toggles with Jesmon — show it below, not above.
    return {
      evolvesFrom,
      evolvesTo: evolvesTo.filter(
        (name) => !sharedSet.has(name.toLowerCase()),
      ),
    };
  }

  // e.g. Bacchusmon: DM is the forward form above; omit it from the bottom row.
  return {
    evolvesFrom: evolvesFrom.filter(
      (name) => !sharedSet.has(name.toLowerCase()),
    ),
    evolvesTo,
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
