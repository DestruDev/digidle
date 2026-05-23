import type { GuessResult } from "@/lib/classic-game";
import type { Digimon } from "@/lib/digimon";

export type GameMode = "classic" | "silhouette" | "digievopath";

export type GameSession = {
  /** Daily timezone day this session belongs to; stale sessions reset at day rollover. */
  dayKey: string;
  answer: Digimon;
  guesses: GuessResult[];
};

export type GameSessions = Record<GameMode, GameSession | null>;

export const emptyGameSessions = (): GameSessions => ({
  classic: null,
  silhouette: null,
  digievopath: null,
});
