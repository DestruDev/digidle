import { defaultAppLocale, type AppLocale } from "@/lib/i18n";
import {
  defaultPlayTypeByMode,
  type PlayType,
  type PlayTypeByMode,
  UNLIMITED_MODE_ENABLED,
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

function readPlayType(value: unknown): PlayType | null {
  if (value === "daily" || value === "unlimited") return value;
  return null;
}

function readPlayTypeByMode(value: unknown): PlayTypeByMode {
  const defaults = defaultPlayTypeByMode();
  if (!value || typeof value !== "object") return defaults;

  const stored = value as Partial<Record<keyof PlayTypeByMode, unknown>>;
  const classic = readPlayType(stored.classic) ?? defaults.classic;
  const digivolutionpath =
    readPlayType(stored.digivolutionpath) ?? defaults.digivolutionpath;

  if (!UNLIMITED_MODE_ENABLED) return defaults;

  return { classic, digivolutionpath };
}

export function loadGameSettings(): GameSettings {
  if (typeof window === "undefined") return defaultGameSettings;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultGameSettings;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      language:
        parsed.language === "es" || parsed.language === "en"
          ? parsed.language
          : defaultGameSettings.language,
      colorBlindMode: Boolean(parsed.colorBlindMode),
      playTypeByMode: readPlayTypeByMode(parsed.playTypeByMode),
    };
  } catch {
    return defaultGameSettings;
  }
}

export function saveGameSettings(settings: GameSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
