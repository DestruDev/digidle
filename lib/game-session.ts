import type { GuessResult } from "@/lib/classic-game";
import type { DigivolutionPathGuess } from "@/lib/digivolution-path-game";
import type { Digimon } from "@/lib/digimon";
import type { PlayType } from "@/lib/play-type";
import type { UnlimitedEconomy } from "@/lib/unlimited-points";

export type GameMode = "classic" | "digivolutionpath";

export type GameSession = {
  /** Daily timezone day for daily puzzles; `"unlimited"` for practice mode. */
  dayKey: string;
  playType: PlayType;
  answer: Digimon;
  /** Classic mode guesses. */
  guesses: GuessResult[];
  /** Digivolution path: names from answer.evolvesFrom / evolvesTo. */
  evolvesFrom: string[];
  evolvesTo: string[];
  /** Digivolution path mode guesses. */
  digivolutionGuesses: DigivolutionPathGuess[];
  /** Points wallet for unlimited mode only; null/undefined for daily. */
  unlimitedEconomy?: UnlimitedEconomy | null;
};

export type ModeSessions = Record<PlayType, GameSession | null>;

export type GameSessions = Record<GameMode, ModeSessions>;

export const emptyModeSessions = (): ModeSessions => ({
  daily: null,
  unlimited: null,
});

export const emptyGameSessions = (): GameSessions => ({
  classic: emptyModeSessions(),
  digivolutionpath: emptyModeSessions(),
});
