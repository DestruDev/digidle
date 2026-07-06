import { defaultAppLocale, type AppLocale } from "@/lib/i18n";
import {
  defaultPlayTypeByMode,
  type PlayTypeByMode,
} from "@/lib/play-type";

export type GameSettings = {
  language: AppLocale;
  colorBlindMode: boolean;
  playTypeByMode: PlayTypeByMode;
};

export const defaultGameSettings: GameSettings = {
  language: defaultAppLocale,
  colorBlindMode: false,
  playTypeByMode: defaultPlayTypeByMode(),
};

const STORAGE_KEY = "digidle-settings";

type StoredGameSettings = Omit<GameSettings, "playTypeByMode">;

export function loadGameSettings(): GameSettings {
  if (typeof window === "undefined") return defaultGameSettings;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultGameSettings;
    const parsed = JSON.parse(raw) as Partial<StoredGameSettings>;
    return {
      language:
        parsed.language === "es" || parsed.language === "en"
          ? parsed.language
          : defaultGameSettings.language,
      colorBlindMode: Boolean(parsed.colorBlindMode),
      playTypeByMode: defaultPlayTypeByMode(),
    };
  } catch {
    return defaultGameSettings;
  }
}

export function saveGameSettings(settings: GameSettings): void {
  if (typeof window === "undefined") return;
  const { playTypeByMode: _playTypeByMode, ...persisted } = settings;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
}
