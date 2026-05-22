"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  defaultGameSettings,
  loadGameSettings,
  saveGameSettings,
  type GameSettings,
} from "@/lib/game-settings";
import type { Digimon } from "@/lib/digimon";

type GameSettingsContextValue = {
  settings: GameSettings;
  setSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K],
  ) => void;
  classicAnswer: Digimon | null;
  setClassicAnswer: (digimon: Digimon | null) => void;
};

const GameSettingsContext = createContext<GameSettingsContextValue | null>(
  null,
);

export function GameSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState(defaultGameSettings);
  const [classicAnswer, setClassicAnswer] = useState<Digimon | null>(null);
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

  const value = useMemo(
    () => ({ settings, setSetting, classicAnswer, setClassicAnswer }),
    [settings, setSetting, classicAnswer],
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
