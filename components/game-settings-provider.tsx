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
import type { GameMode } from "@/lib/game-session";
import {
  defaultGameSettings,
  loadGameSettings,
  saveGameSettings,
  type GameSettings,
} from "@/lib/game-settings";
import {
  emptyGameSessions,
  type GameSession,
  type GameSessions,
} from "@/lib/game-session";

type GameSettingsContextValue = {
  settings: GameSettings;
  setSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K],
  ) => void;
  sessions: GameSessions;
  ensureSession: (mode: GameMode) => void;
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

export function GameSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState(defaultGameSettings);
  const [sessions, setSessions] = useState<GameSessions>(emptyGameSessions);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSettings(loadGameSettings());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveGameSettings(settings);
  }, [settings, hydrated]);

  const setSetting = useCallback(
    <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const ensureSession = useCallback((mode: GameMode) => {
    setSessions((prev) => {
      const existing = prev[mode];
      if (existing && isSessionCurrent(existing)) return prev;
      return { ...prev, [mode]: createSession(mode) };
    });
  }, []);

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
    () => ({ settings, setSetting, sessions, ensureSession, updateSession }),
    [settings, setSetting, sessions, ensureSession, updateSession],
  );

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

export function useGameSession(mode: GameMode): GameSession {
  const { sessions, ensureSession } = useGameSettings();
  const dayKey = getDailyDayKey();
  const placeholder = useMemo(() => createSession(mode), [mode, dayKey]);
  const session = sessions[mode];

  useEffect(() => {
    ensureSession(mode);
  }, [mode, session?.dayKey, ensureSession]);

  if (!session || !isSessionCurrent(session)) {
    return placeholder;
  }
  return session;
}
