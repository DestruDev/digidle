import type { GameMode } from "@/lib/game-session";
import { getPlayerId } from "@/lib/player-id";
import type { PublicUnlimitedPlayers } from "@/lib/unlimited-players";

function registeredKey(mode: GameMode): string {
  return `digidle-unlimited-player-registered-${mode}`;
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

/** Register this browser as an Unlimited player once per mode, then return latest count. */
export async function syncUnlimitedPlayer(
  mode: GameMode,
): Promise<PublicUnlimitedPlayers | null> {
  if (typeof window === "undefined") return null;

  const alreadyRegistered = localStorage.getItem(registeredKey(mode)) === "1";
  if (alreadyRegistered) {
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

  localStorage.setItem(registeredKey(mode), "1");
  return (await response.json()) as PublicUnlimitedPlayers;
}
