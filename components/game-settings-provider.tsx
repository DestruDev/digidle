"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  getDailyAnswerForMode,
  getDailyDayKey,
  getMsUntilNextDailyDay,
  getRandomAnswer,
} from "@/lib/classic-game";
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
import {
  getEffectivePlayType,
  UNLIMITED_DAY_KEY,
  defaultPlayTypeByMode,
  type PlayType,
} from "@/lib/play-type";
import { createUnlimitedEconomy } from "@/lib/unlimited-points";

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

function createSession(mode: GameMode, playType: PlayType): GameSession {
  const answer =
    playType === "daily"
      ? getDailyAnswerForMode(mode)
      : getRandomAnswer();
  const { evolvesFrom, evolvesTo } = createDigivolutionPathSessionFields(answer);
  return {
    dayKey: playType === "daily" ? getDailyDayKey() : UNLIMITED_DAY_KEY,
    playType,
    answer,
    guesses: [],
    evolvesFrom: mode === "digivolutionpath" ? evolvesFrom : [],
    evolvesTo: mode === "digivolutionpath" ? evolvesTo : [],
    digivolutionGuesses: [],
    unlimitedEconomy: playType === "unlimited" ? createUnlimitedEconomy() : null,
  };
}

function isDailySessionCurrent(session: GameSession): boolean {
  return session.dayKey === getDailyDayKey();
}

function refreshDailySessions(
  prev: GameSessions,
  dayKey = getDailyDayKey(),
): GameSessions | null {
  let changed = false;
  const next: GameSessions = {
    classic: { ...prev.classic },
    digivolutionpath: { ...prev.digivolutionpath },
  };

  for (const mode of GAME_MODES) {
    const dailySession = next[mode].daily;
    if (!dailySession || dailySession.dayKey !== dayKey) {
      next[mode].daily = createSession(mode, "daily");
      changed = true;
    }
  }

  return changed ? next : null;
}

function ensureCurrentSessions(loaded: GameSessions): GameSessions {
  const next: GameSessions = {
    classic: { ...loaded.classic },
    digivolutionpath: { ...loaded.digivolutionpath },
  };

  for (const mode of GAME_MODES) {
    const dailySession = next[mode].daily;
    if (!dailySession || !isDailySessionCurrent(dailySession)) {
      next[mode].daily = createSession(mode, "daily");
    }
  }

  return next;
}

/** Create any missing session for the active play type of each mode. */
function ensureSessionsForPlayTypes(
  sessions: GameSessions,
  playTypeByMode: GameSettings["playTypeByMode"],
): GameSessions {
  let changed = false;
  const next: GameSessions = {
    classic: { ...sessions.classic },
    digivolutionpath: { ...sessions.digivolutionpath },
  };

  for (const mode of GAME_MODES) {
    const playType = getEffectivePlayType(playTypeByMode, mode);
    if (!next[mode][playType]) {
      next[mode][playType] = createSession(mode, playType);
      changed = true;
    }
  }

  return changed ? next : sessions;
}

export function GameSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [settings, setSettings] = useState(defaultGameSettings);
  const [sessions, setSessions] = useState<GameSessions>(() => emptyGameSessions());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loadedSettings = loadGameSettings();
    setSettings(loadedSettings);
    setSessions(
      ensureSessionsForPlayTypes(
        ensureCurrentSessions(loadGameSessions()),
        loadedSettings.playTypeByMode,
      ),
    );
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    setSessions((prev) => refreshDailySessions(prev) ?? prev);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;

    let timeoutId = 0;

    const scheduleDailyRefresh = () => {
      timeoutId = window.setTimeout(() => {
        setSessions((prev) => refreshDailySessions(prev) ?? prev);
        scheduleDailyRefresh();
      }, getMsUntilNextDailyDay() + 50);
    };

    scheduleDailyRefresh();

    return () => window.clearTimeout(timeoutId);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;

    setSessions((prev) =>
      ensureSessionsForPlayTypes(prev, settings.playTypeByMode),
    );
  }, [hydrated, settings.playTypeByMode]);

  useEffect(() => {
    if (!hydrated) return;
    if (pathname !== "/") return;

    setSettings((prev) => {
      if (
        prev.playTypeByMode.classic === "daily" &&
        prev.playTypeByMode.digivolutionpath === "daily"
      ) {
        return prev;
      }
      return {
        ...prev,
        playTypeByMode: defaultPlayTypeByMode(),
      };
    });
  }, [pathname, hydrated]);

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
      if (key === "playTypeByMode") {
        const playTypeByMode = value as GameSettings["playTypeByMode"];
        // Materialize sessions in the same update as the play-type change so
        // useGameSession never renders against a missing unlimited session.
        setSessions((prev) =>
          ensureSessionsForPlayTypes(prev, playTypeByMode),
        );
      }
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const updateSession = useCallback(
    (mode: GameMode, updater: (session: GameSession) => GameSession) => {
      setSessions((prev) => {
        const playType = getEffectivePlayType(settings.playTypeByMode, mode);
        const current =
          prev[mode][playType] &&
          (playType === "unlimited" ||
            isDailySessionCurrent(prev[mode][playType]!))
            ? prev[mode][playType]!
            : createSession(mode, playType);

        return {
          ...prev,
          [mode]: {
            ...prev[mode],
            [playType]: updater(current),
          },
        };
      });
    },
    [settings.playTypeByMode],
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

export function usePlayType(mode: GameMode): PlayType {
  const { settings } = useGameSettings();
  return getEffectivePlayType(settings.playTypeByMode, mode);
}

export function useGameSession(mode: GameMode): GameSession {
  const { sessions, settings } = useGameSettings();
  const playType = getEffectivePlayType(settings.playTypeByMode, mode);
  const session = sessions[mode][playType];
  if (!session) {
    throw new Error(
      `Missing ${playType} session for ${mode}; provider should materialize it`,
    );
  }
  return session;
}
