import {
  getUnlimitedPlayersForMode,
  recordUnlimitedPlayer,
} from "@/lib/unlimited-players";
import { StatsStorageError } from "@/lib/stats-store";
import type { GameMode } from "@/lib/game-session";

export const dynamic = "force-dynamic";

function parseMode(value: string | null | undefined): GameMode | null {
  if (value === "classic" || value === "digivolutionpath") return value;
  return null;
}

export async function GET(request: Request) {
  const mode = parseMode(new URL(request.url).searchParams.get("mode"));
  if (!mode) {
    return Response.json({ error: "Invalid mode" }, { status: 400 });
  }

  const stats = await getUnlimitedPlayersForMode(mode);
  return Response.json(stats, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  let body: {
    mode?: string;
    playerId?: string;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const mode = parseMode(body.mode);
  if (!mode || !body.playerId) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  try {
    const stats = await recordUnlimitedPlayer(mode, body.playerId);
    return Response.json(stats, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof StatsStorageError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
