import {
  getClassicStatsForToday,
  recordClassicGuess,
  recordClassicWin,
  resetClassicStatsForToday,
} from "@/lib/daily-classic-stats";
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

  const stats = await getClassicStatsForToday(mode);
  return Response.json(stats, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  let body: {
    mode?: string;
    playerId?: string;
    event?: string;
    attempts?: number;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const mode = parseMode(body.mode);
  if (!mode) {
    return Response.json({ error: "Invalid mode" }, { status: 400 });
  }

  const { playerId, event, attempts } = body;

  try {
    if (event === "reset") {
      const stats = await resetClassicStatsForToday(mode);
      return Response.json(stats, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (!playerId || (event !== "guess" && event !== "win")) {
      return Response.json({ error: "Invalid payload" }, { status: 400 });
    }

    const stats =
      event === "guess"
        ? await recordClassicGuess(mode, playerId)
        : await recordClassicWin(mode, playerId, attempts ?? 0);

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
