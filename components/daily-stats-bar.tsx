"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchClassicStats,
  type PublicClassicStats,
} from "@/lib/classic-stats-client";
import { formatCountdown, getMsUntilNextDailyDay } from "@/lib/classic-game";

const POLL_MS = 15_000;

function formatAverage(average: number | null): string {
  if (average === null) return "—";
  return Number.isInteger(average) ? String(average) : average.toFixed(1);
}

export function DailyStatsBar() {
  const [stats, setStats] = useState<PublicClassicStats | null>(null);
  const [remainingMs, setRemainingMs] = useState(() => getMsUntilNextDailyDay());

  const loadStats = useCallback(async () => {
    const next = await fetchClassicStats();
    if (next) setStats(next);
  }, []);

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
    <div
      className="fixed bottom-3 right-3 z-30 max-w-[min(100vw-1.5rem,28rem)] rounded border border-[#c9a86a]/80 bg-[#2b2b2b]/95 px-3 py-2 text-right text-[10px] text-white shadow-lg backdrop-blur-sm sm:bottom-4 sm:right-4 sm:text-xs"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
        <span>
          <span className="text-white/60">Players </span>
          <span className="font-bold text-[#ffcb05]">
            {stats?.players ?? "—"}
          </span>
        </span>
        <span>
          <span className="text-white/60">Attempts </span>
          <span className="font-bold text-[#ffcb05]">
            {stats?.attempts ?? "—"}
          </span>
        </span>
        <span>
          <span className="text-white/60">Avg </span>
          <span className="font-bold text-[#ffcb05]">
            {formatAverage(stats?.averageAttempts ?? null)}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-white/60">Next </span>
          <span className="inline-flex items-center gap-0.5 font-bold tabular-nums text-[#ffcb05]">
            {formatCountdown(remainingMs)}
            <span className="font-normal text-white/60">(MDT)</span>
          </span>
        </span>
      </div>
    </div>
  );
}

export function notifyStatsUpdated(): void {
  window.dispatchEvent(new Event("digidle-stats-updated"));
}
