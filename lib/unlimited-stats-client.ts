import { getDailyDayKey } from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";
import { getPlayerId } from "@/lib/player-id";
import type { PublicUnlimitedPlayers } from "@/lib/unlimited-players";

function registeredKey(mode: GameMode): string {
  return `digidle-unlimited-player-registered-${mode}`;
}

type RegisteredState = {
  dayKey: string;
};

function readRegisteredDay(mode: GameMode): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(registeredKey(mode));
    if (!raw) return null;
    // Legacy: plain "1" meant forever — treat as not registered for today.
    if (raw === "1") return null;
    const parsed = JSON.parse(raw) as RegisteredState;
    return typeof parsed.dayKey === "string" ? parsed.dayKey : null;
  } catch {
    return null;
  }
}

function writeRegisteredDay(mode: GameMode, dayKey: string): void {
  localStorage.setItem(registeredKey(mode), JSON.stringify({ dayKey }));
}

export async function fetchUnlimitedPlayers(
  mode: GameMode,
): Promise<PublicUnlimitedPlayers | null> {
  const response = await fetch(
    `/api/stats/unlimited?mode=${encodeURIComponent(mode)}`,
    { cache: "no-store" },
  );
  if (!response.ok) return null;
  return (await response.json()) as PublicUnlimitedPlayers;
}

/** Register this browser as an Unlimited player once per day per mode. */
export async function syncUnlimitedPlayer(
  mode: GameMode,
): Promise<PublicUnlimitedPlayers | null> {
  if (typeof window === "undefined") return null;

  const dayKey = getDailyDayKey();
  if (readRegisteredDay(mode) === dayKey) {
    return fetchUnlimitedPlayers(mode);
  }

  const playerId = getPlayerId();
  if (!playerId) return null;

  const response = await fetch("/api/stats/unlimited", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, playerId }),
    cache: "no-store",
  });

  if (!response.ok) return null;

  writeRegisteredDay(mode, dayKey);
  return (await response.json()) as PublicUnlimitedPlayers;
}
