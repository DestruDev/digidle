import type { GameMode } from "@/lib/game-session";

/** Flip to true when unlimited mode is ready to ship. */
export const UNLIMITED_MODE_ENABLED = false;

export type PlayType = "daily" | "unlimited";

export const PLAY_TYPES: PlayType[] = ["daily", "unlimited"];

export const UNLIMITED_DAY_KEY = "unlimited";

export type PlayTypeByMode = Record<GameMode, PlayType>;

export const defaultPlayTypeByMode = (): PlayTypeByMode => ({
  classic: "daily",
  digivolutionpath: "daily",
});

export function isDailyPlayType(playType: PlayType): boolean {
  return playType === "daily";
}

export function togglePlayType(playType: PlayType): PlayType {
  return playType === "daily" ? "unlimited" : "daily";
}

export function getEffectivePlayType(
  playTypeByMode: PlayTypeByMode,
  mode: GameMode,
): PlayType {
  if (!UNLIMITED_MODE_ENABLED) return "daily";
  return playTypeByMode[mode];
}
