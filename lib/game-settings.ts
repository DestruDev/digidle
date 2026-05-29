export type GameSettings = {
  showGuessTarget: boolean;
  showRandomButton: boolean;
  showSetTargetButton: boolean;
  colorBlindMode: boolean;
};

export const defaultGameSettings: GameSettings = {
  showGuessTarget: false,
  showRandomButton: false,
  showSetTargetButton: false,
  colorBlindMode: false,
};

const STORAGE_KEY = "digidle-settings";

export function loadGameSettings(): GameSettings {
  if (typeof window === "undefined") return defaultGameSettings;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultGameSettings;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      showGuessTarget: Boolean(parsed.showGuessTarget),
      showRandomButton: Boolean(parsed.showRandomButton),
      showSetTargetButton: Boolean(parsed.showSetTargetButton),
      colorBlindMode: Boolean(parsed.colorBlindMode),
    };
  } catch {
    return defaultGameSettings;
  }
}

export function saveGameSettings(settings: GameSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
