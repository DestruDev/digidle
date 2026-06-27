"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getDailyAnswerForMode, getDailyDayKey } from "@/lib/classic-game";
import { createDigivolutionPathSessionFields } from "@/lib/digivolution-path-game";
import {
  emptyGameSessions,
  type GameMode,
  type GameSession,
  type GameSessions,
} from "@/lib/game-session";
import {
  loadGameSessions,
  saveGameSessions,
} from "@/lib/game-session-storage";
import {
  defaultGameSettings,
  loadGameSettings,
  saveGameSettings,
  type GameSettings,
} from "@/lib/game-settings";
import { getMessages, type Messages } from "@/lib/i18n";

const GAME_MODES: GameMode[] = ["classic", "digivolutionpath"];

type GameSettingsContextValue = {
  settings: GameSettings;
  setSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K],
  ) => void;
  sessions: GameSessions;
  hydrated: boolean;
  updateSession: (
    mode: GameMode,
    updater: (session: GameSession) => GameSession,
  ) => void;
};

const GameSettingsContext = createContext<GameSettingsContextValue | null>(
  null,
);

function createSession(mode: GameMode): GameSession {
  const answer = getDailyAnswerForMode(mode);
  const { evolvesFrom, evolvesTo } = createDigivolutionPathSessionFields(answer);
  return {
    dayKey: getDailyDayKey(),
    answer,
    guesses: [],
    evolvesFrom: mode === "digivolutionpath" ? evolvesFrom : [],
    evolvesTo: mode === "digivolutionpath" ? evolvesTo : [],
    digivolutionGuesses: [],
  };
}

function isSessionCurrent(session: GameSession): boolean {
  return session.dayKey === getDailyDayKey();
}

function ensureCurrentSessions(loaded: GameSessions): GameSessions {
  const next: GameSessions = { ...loaded };

  for (const mode of GAME_MODES) {
    const existing = next[mode];
    if (!existing || !isSessionCurrent(existing)) {
      next[mode] = createSession(mode);
    }
  }

  return next;
}

export function GameSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState(defaultGameSettings);
  const [sessions, setSessions] = useState<GameSessions>(() => emptyGameSessions());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(loadGameSettings());
    setSessions(ensureCurrentSessions(loadGameSessions()));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const dayKey = getDailyDayKey();
    setSessions((prev) => {
      let changed = false;
      const next: GameSessions = { ...prev };

      for (const mode of GAME_MODES) {
        const existing = next[mode];
        if (!existing || existing.dayKey !== dayKey) {
          next[mode] = createSession(mode);
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveGameSettings(settings);
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveGameSessions(sessions);
  }, [sessions, hydrated]);

  const setSetting = useCallback(
    <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const updateSession = useCallback(
    (mode: GameMode, updater: (session: GameSession) => GameSession) => {
      setSessions((prev) => {
        const current =
          prev[mode] && isSessionCurrent(prev[mode]!)
            ? prev[mode]!
            : createSession(mode);
        return { ...prev, [mode]: updater(current) };
      });
    },
    [],
  );

  const value = useMemo(
    () => ({ settings, setSetting, sessions, hydrated, updateSession }),
    [settings, setSetting, sessions, hydrated, updateSession],
  );

  if (!hydrated) {
    return null;
  }

  return (
    <GameSettingsContext.Provider value={value}>
      {children}
    </GameSettingsContext.Provider>
  );
}

export function useGameSettings() {
  const ctx = useContext(GameSettingsContext);
  if (!ctx) {
    throw new Error("useGameSettings must be used within GameSettingsProvider");
  }
  return ctx;
}

export function useTranslations(): Messages {
  const { settings } = useGameSettings();
  return getMessages(settings.language);
}

export function useGameSession(mode: GameMode): GameSession {
  const { sessions } = useGameSettings();
  return sessions[mode] ?? createSession(mode);
}
