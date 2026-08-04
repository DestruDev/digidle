import type { GuessResult } from "@/lib/classic-game";
import { getDailyDayKey } from "@/lib/classic-game";
import type { DigivolutionPathGuess } from "@/lib/digivolution-path-game";
import { digimonList, type Digimon } from "@/lib/digimon";
import {
  emptyGameSessions,
  emptyModeSessions,
  type GameMode,
  type GameSession,
  type GameSessions,
  type ModeSessions,
} from "@/lib/game-session";
import {
  PLAY_TYPES,
  UNLIMITED_DAY_KEY,
  type PlayType,
} from "@/lib/play-type";
import {
  normalizeUnlimitedEconomy,
  type UnlimitedEconomy,
} from "@/lib/unlimited-points";

const STORAGE_KEY = "digidle-sessions";

type StoredGuessResult = Omit<GuessResult, "guess"> & { guessId: number };
type StoredDigivolutionPathGuess = Omit<DigivolutionPathGuess, "guess"> & {
  guessId: number;
};

type StoredGameSession = {
  dayKey: string;
  playType?: PlayType;
  answerId: number;
  guesses: StoredGuessResult[];
  evolvesFrom: string[];
  evolvesTo: string[];
  digivolutionGuesses: StoredDigivolutionPathGuess[];
  unlimitedEconomy?: UnlimitedEconomy | null;
};

type StoredModeSessions = Record<PlayType, StoredGameSession | null>;

type StoredGameSessions = Record<GameMode, StoredModeSessions | StoredGameSession | null>;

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
    playType: session.playType,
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
    unlimitedEconomy:
      session.playType === "unlimited"
        ? normalizeUnlimitedEconomy(session.unlimitedEconomy)
        : null,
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

function inferStoredPlayType(stored: StoredGameSession): PlayType {
  if (stored.playType === "daily" || stored.playType === "unlimited") {
    return stored.playType;
  }
  return stored.dayKey === UNLIMITED_DAY_KEY ? "unlimited" : "daily";
}

function deserializeSession(
  stored: StoredGameSession,
  playType: PlayType,
): GameSession | null {
  const answer = getDigimonById(stored.answerId);
  if (!answer) return null;

  const storedPlayType = inferStoredPlayType(stored);

  if (playType === "daily") {
    if (storedPlayType === "unlimited") return null;
    if (stored.dayKey !== getDailyDayKey()) return null;
  } else if (storedPlayType !== "unlimited") {
    return null;
  }

  return {
    dayKey: playType === "unlimited" ? UNLIMITED_DAY_KEY : stored.dayKey,
    playType,
    answer,
    guesses: stored.guesses
      .map(deserializeGuess)
      .filter((guess): guess is GuessResult => guess !== null),
    evolvesFrom: stored.evolvesFrom,
    evolvesTo: stored.evolvesTo,
    digivolutionGuesses: stored.digivolutionGuesses
      .map(deserializeDigivolutionGuess)
      .filter((guess): guess is DigivolutionPathGuess => guess !== null),
    unlimitedEconomy:
      playType === "unlimited"
        ? normalizeUnlimitedEconomy(stored.unlimitedEconomy)
        : null,
  };
}

function isLegacyStoredSession(
  value: StoredGameSessions[GameMode],
): value is StoredGameSession | null {
  return (
    value === null ||
    (typeof value === "object" && "answerId" in value && !("daily" in value))
  );
}

function normalizeStoredModeSessions(
  value: StoredGameSessions[GameMode],
): StoredModeSessions {
  if (isLegacyStoredSession(value)) {
    if (value && inferStoredPlayType(value) === "unlimited") {
      return { daily: null, unlimited: value };
    }
    return { daily: value, unlimited: null };
  }

  const stored = value as StoredModeSessions;
  const daily = stored?.daily ?? null;
  const unlimited = stored?.unlimited ?? null;

  if (daily && inferStoredPlayType(daily) === "unlimited") {
    return {
      daily: null,
      unlimited: unlimited ?? daily,
    };
  }

  if (unlimited && inferStoredPlayType(unlimited) === "daily") {
    return {
      daily: daily ?? unlimited,
      unlimited: null,
    };
  }

  return { daily, unlimited };
}

function deserializeModeSessions(stored: StoredModeSessions): ModeSessions {
  const next = emptyModeSessions();

  for (const playType of PLAY_TYPES) {
    const session = stored[playType];
    next[playType] = session ? deserializeSession(session, playType) : null;
  }

  return next;
}

export function loadGameSessions(): GameSessions {
  if (typeof window === "undefined") {
    return emptyGameSessions();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptyGameSessions();
    }

    const parsed = JSON.parse(raw) as Partial<StoredGameSessions>;
    return {
      classic: deserializeModeSessions(normalizeStoredModeSessions(parsed.classic ?? null)),
      digivolutionpath: deserializeModeSessions(
        normalizeStoredModeSessions(parsed.digivolutionpath ?? null),
      ),
    };
  } catch {
    return emptyGameSessions();
  }
}

export function saveGameSessions(sessions: GameSessions): void {
  if (typeof window === "undefined") return;

  const serializeModeSessions = (modeSessions: ModeSessions): StoredModeSessions => ({
    daily: modeSessions.daily ? serializeSession(modeSessions.daily) : null,
    unlimited: modeSessions.unlimited
      ? serializeSession(modeSessions.unlimited)
      : null,
  });

  const payload: StoredGameSessions = {
    classic: serializeModeSessions(sessions.classic),
    digivolutionpath: serializeModeSessions(sessions.digivolutionpath),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearStoredGameSessions(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
