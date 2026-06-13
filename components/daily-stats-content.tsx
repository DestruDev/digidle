"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchClassicStats,
  type PublicClassicStats,
} from "@/lib/classic-stats-client";
import {
  formatCountdown,
  getMsUntilNextDailyDay,
  getYesterdayDailyAnswerForMode,
} from "@/lib/classic-game";
import type { GameMode } from "@/lib/game-session";
import { GAME_MODES } from "@/lib/game-modes";

const POLL_MS = 15_000;

function formatAverage(average: number | null): string {
  if (average === null) return "—";
  return Number.isInteger(average) ? String(average) : average.toFixed(1);
}

function StatRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 py-2.5 last:border-0">
      <span className="text-white/70">{label}</span>
      <span className="font-bold tabular-nums text-[#ffcb05]">{value}</span>
    </div>
  );
}

function ModeStatsBlock({
  mode,
  stats,
}: {
  mode: GameMode;
  stats: PublicClassicStats | null;
}) {
  const label = GAME_MODES.find((m) => m.id === mode)?.label ?? mode;
  const yesterdayAnswer = getYesterdayDailyAnswerForMode(mode);

  return (
    <div className="rounded border border-white/15 bg-[#1a1a1a]/60 px-4 py-1">
      <p className="mb-1 border-b border-white/15 py-2 text-center text-xs font-bold uppercase tracking-wide text-white">
        {label}
      </p>
      <StatRow label="Players" value={stats?.players ?? "—"} />
      <StatRow label="Attempts" value={stats?.attempts ?? "—"} />
      <StatRow label="Average guesses" value={formatAverage(stats?.averageAttempts ?? null)} />
      <StatRow label="Yesterday's Digimon" value={yesterdayAnswer.name} />
    </div>
  );
}

type DailyStatsContentProps = {
  mode: GameMode | null;
};

export function DailyStatsContent({ mode }: DailyStatsContentProps) {
  const modes: GameMode[] =
    mode === null ? ["classic", "digivolutionpath"] : [mode];
  const [statsByMode, setStatsByMode] = useState<
    Partial<Record<GameMode, PublicClassicStats>>
  >({});
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState(() => getMsUntilNextDailyDay());

  const loadStats = useCallback(async () => {
    const entries = await Promise.all(
      modes.map(async (m) => {
        const stats = await fetchClassicStats(m);
        return [m, stats] as const;
      }),
    );
    setStatsByMode(
      Object.fromEntries(
        entries.filter((entry): entry is [GameMode, PublicClassicStats] =>
          Boolean(entry[1]),
        ),
      ),
    );
    const unavailable = entries.find(
      ([, stats]) => stats?.storage === "unavailable",
    )?.[1];
    setStorageWarning(unavailable?.storageMessage ?? null);
  }, [mode]);

  useEffect(() => {
    loadStats();
    const pollId = window.setInterval(loadStats, POLL_MS);
    return () => window.clearInterval(pollId);
  }, [loadStats]);

  useEffect(() => {
    const onStatsUpdated = () => {
      void loadStats();
    };
    window.addEventListener("digidle-stats-updated", onStatsUpdated);
    return () =>
      window.removeEventListener("digidle-stats-updated", onStatsUpdated);
  }, [loadStats]);

  useEffect(() => {
    const tick = () => setRemainingMs(getMsUntilNextDailyDay());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-4" aria-live="polite">
      {modes.map((m) => (
        <ModeStatsBlock key={m} mode={m} stats={statsByMode[m] ?? null} />
      ))}
      <div className="rounded border border-white/15 bg-[#1a1a1a]/60 px-4 py-3 text-center">
        <p className="text-white/70">Time until next puzzle</p>
        <p className="mt-1 font-bold tabular-nums text-[#ffcb05]">
          {formatCountdown(remainingMs)}
          <span className="ml-1.5 font-normal text-white/60">(MDT)</span>
        </p>
      </div>
      <p className="text-center text-white/50">
        Stats are for today&apos;s daily puzzle in this mode.
      </p>
      {storageWarning ? (
        <p className="rounded border border-[#ffcb05]/40 bg-[#ffcb05]/10 px-3 py-2 text-center text-[11px] leading-relaxed text-[#ffcb05] sm:text-xs">
          {storageWarning}
        </p>
      ) : null}
    </div>
  );
}

export function notifyStatsUpdated(): void {
  window.dispatchEvent(new Event("digidle-stats-updated"));
}
