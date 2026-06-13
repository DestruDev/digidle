import type { GuessResult } from "@/lib/classic-game";
import { getDailyDayKey } from "@/lib/classic-game";
import type { DigivolutionPathGuess } from "@/lib/digivolution-path-game";
import { digimonList, type Digimon } from "@/lib/digimon";
import type { GameMode, GameSession, GameSessions } from "@/lib/game-session";

const STORAGE_KEY = "digidle-sessions";

type StoredGuessResult = Omit<GuessResult, "guess"> & { guessId: number };
type StoredDigivolutionPathGuess = Omit<DigivolutionPathGuess, "guess"> & {
  guessId: number;
};

type StoredGameSession = {
  dayKey: string;
  answerId: number;
  guesses: StoredGuessResult[];
  evolvesFrom: string[];
  evolvesTo: string[];
  digivolutionGuesses: StoredDigivolutionPathGuess[];
};

type StoredGameSessions = Record<GameMode, StoredGameSession | null>;

function getDigimonById(id: number): Digimon | undefined {
  return digimonList.find((digimon) => digimon.id === id);
}

function serializeGuess(guess: GuessResult): StoredGuessResult | null {
  return {
    guessId: guess.guess.id,
    correct: guess.correct,
    identicalElements: guess.identicalElements,
    stageHint: guess.stageHint,
  };
}

function serializeDigivolutionGuess(
  guess: DigivolutionPathGuess,
): StoredDigivolutionPathGuess | null {
  return {
    guessId: guess.guess.id,
    correct: guess.correct,
    relation: guess.relation,
    identicalEvolutionParameters: guess.identicalEvolutionParameters,
  };
}

function serializeSession(session: GameSession): StoredGameSession {
  return {
    dayKey: session.dayKey,
    answerId: session.answer.id,
    guesses: session.guesses
      .map(serializeGuess)
      .filter((guess): guess is StoredGuessResult => guess !== null),
    evolvesFrom: session.evolvesFrom,
    evolvesTo: session.evolvesTo,
    digivolutionGuesses: session.digivolutionGuesses
      .map(serializeDigivolutionGuess)
      .filter(
        (guess): guess is StoredDigivolutionPathGuess => guess !== null,
      ),
  };
}

function deserializeGuess(stored: StoredGuessResult): GuessResult | null {
  const guess = getDigimonById(stored.guessId);
  if (!guess) return null;

  return {
    guess,
    correct: stored.correct,
    identicalElements: stored.identicalElements,
    stageHint: stored.stageHint,
  };
}

function deserializeDigivolutionGuess(
  stored: StoredDigivolutionPathGuess,
): DigivolutionPathGuess | null {
  const guess = getDigimonById(stored.guessId);
  if (!guess) return null;

  return {
    guess,
    correct: stored.correct,
    relation: stored.relation,
    identicalEvolutionParameters: stored.identicalEvolutionParameters,
  };
}

function deserializeSession(stored: StoredGameSession): GameSession | null {
  const answer = getDigimonById(stored.answerId);
  if (!answer || stored.dayKey !== getDailyDayKey()) {
    return null;
  }

  return {
    dayKey: stored.dayKey,
    answer,
    guesses: stored.guesses
      .map(deserializeGuess)
      .filter((guess): guess is GuessResult => guess !== null),
    evolvesFrom: stored.evolvesFrom,
    evolvesTo: stored.evolvesTo,
    digivolutionGuesses: stored.digivolutionGuesses
      .map(deserializeDigivolutionGuess)
      .filter((guess): guess is DigivolutionPathGuess => guess !== null),
  };
}

export function loadGameSessions(): GameSessions {
  if (typeof window === "undefined") {
    return { classic: null, digivolutionpath: null };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { classic: null, digivolutionpath: null };
    }

    const parsed = JSON.parse(raw) as Partial<StoredGameSessions>;
    return {
      classic: parsed.classic ? deserializeSession(parsed.classic) : null,
      digivolutionpath: parsed.digivolutionpath
        ? deserializeSession(parsed.digivolutionpath)
        : null,
    };
  } catch {
    return { classic: null, digivolutionpath: null };
  }
}

export function saveGameSessions(sessions: GameSessions): void {
  if (typeof window === "undefined") return;

  const payload: StoredGameSessions = {
    classic: sessions.classic ? serializeSession(sessions.classic) : null,
    digivolutionpath: sessions.digivolutionpath
      ? serializeSession(sessions.digivolutionpath)
      : null,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearStoredGameSessions(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
