"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getDailyAnswer, getDailyDayKey } from "@/lib/classic-game";
import {
  defaultGameSettings,
  loadGameSettings,
  saveGameSettings,
  type GameSettings,
} from "@/lib/game-settings";
import {
  emptyGameSessions,
  type GameMode,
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

function createSession(): GameSession {
  return { dayKey: getDailyDayKey(), answer: getDailyAnswer(), guesses: [] };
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
      return { ...prev, [mode]: createSession() };
    });
  }, []);

  const updateSession = useCallback(
    (mode: GameMode, updater: (session: GameSession) => GameSession) => {
      setSessions((prev) => {
        const current =
          prev[mode] && isSessionCurrent(prev[mode]!)
            ? prev[mode]!
            : createSession();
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
  const placeholder = useMemo(() => createSession(), []);
  const session = sessions[mode];

  useEffect(() => {
    ensureSession(mode);
  }, [mode, session?.dayKey, ensureSession]);

  if (!session || !isSessionCurrent(session)) {
    return placeholder;
  }
  return session;
}
