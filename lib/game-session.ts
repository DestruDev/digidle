import type { GuessResult } from "@/lib/classic-game";
import type { DigivolutionPathGuess } from "@/lib/digivolution-path-game";
import type { Digimon } from "@/lib/digimon";

export type GameMode = "classic" | "digivolutionpath";

export type GameSession = {
  /** Daily timezone day this session belongs to; stale sessions reset at day rollover. */
  dayKey: string;
  answer: Digimon;
  /** Classic mode guesses. */
  guesses: GuessResult[];
  /** Digivolution path: names from answer.evolvesFrom / evolvesTo. */
  evolvesFrom: string[];
  evolvesTo: string[];
  /** Digivolution path mode guesses. */
  digivolutionGuesses: DigivolutionPathGuess[];
};

export type GameSessions = Record<GameMode, GameSession | null>;

export const emptyGameSessions = (): GameSessions => ({
  classic: null,
  digivolutionpath: null,
});
