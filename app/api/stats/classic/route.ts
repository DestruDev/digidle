import {
  getClassicStatsForToday,
  recordClassicGuess,
  recordClassicWin,
  resetClassicStatsForToday,
} from "@/lib/daily-classic-stats";

export async function GET() {
  const stats = await getClassicStatsForToday();
  return Response.json(stats);
}

export async function POST(request: Request) {
  let body: { playerId?: string; event?: string; attempts?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { playerId, event, attempts } = body;

  if (event === "reset") {
    const stats = await resetClassicStatsForToday();
    return Response.json(stats);
  }

  if (!playerId || (event !== "guess" && event !== "win")) {
    return Response.json({ error: "Invalid payload" }, { status: 400 });
  }

  const stats =
    event === "guess"
      ? await recordClassicGuess(playerId)
      : await recordClassicWin(playerId, attempts ?? 0);

  return Response.json(stats);
}
