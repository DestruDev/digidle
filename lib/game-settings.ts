import { defaultAppLocale, type AppLocale } from "@/lib/i18n";

export type GameSettings = {
  language: AppLocale;
  colorBlindMode: boolean;
};

export const defaultGameSettings: GameSettings = {
  language: defaultAppLocale,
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
      language:
        parsed.language === "es" || parsed.language === "en"
          ? parsed.language
          : defaultGameSettings.language,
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
