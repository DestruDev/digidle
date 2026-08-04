"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  useGameSettings,
  useTranslations,
} from "@/components/game-settings-provider";
import {
  fetchClassicStats,
  type PublicClassicStats,
} from "@/lib/classic-stats-client";
import {
  formatCountdown,
  getMsUntilNextDailyDay,
  getYesterdayDailyAnswerForMode,
  getYesterdayDailyPuzzleNumber,
} from "@/lib/classic-game";
import { getHighestStreak } from "@/lib/daily-streak";
import type { GameMode, GameSessions } from "@/lib/game-session";
import { getModeLabel } from "@/lib/i18n";

const POLL_MS = 15_000;

function getLocalAttemptCount(
  mode: GameMode,
  sessions: GameSessions,
): number {
  const session = sessions[mode].daily;
  if (!session) return 0;
  return mode === "classic"
    ? session.guesses.length
    : session.digivolutionGuesses.length;
}

function formatAverage(
  average: number | null | undefined,
  loading: boolean,
): string {
  if (loading) return "...";
  if (average === null || average === undefined) return "—";
  return Number.isInteger(average) ? String(average) : average.toFixed(1);
}

function formatLoadedStat(
  value: number | null | undefined,
  loading: boolean,
): string | number {
  if (loading) return "...";
  if (value === null || value === undefined) return "—";
  return value;
}

function StatRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 py-2.5 last:border-0">
      <span className="text-white/70">{label}</span>
      <span className="font-bold tabular-nums text-[#ffcb05]">{value}</span>
    </div>
  );
}

function YesterdayDigimonValue({
  puzzleNumber,
  name,
}: {
  puzzleNumber: number | null;
  name: string;
}) {
  return (
    <>
      {puzzleNumber !== null ? (
        <span className="mr-1 text-[0.72em] font-bold leading-none text-[#ffcb05]/90">
          #{puzzleNumber}
        </span>
      ) : null}
      {name}
    </>
  );
}

function ModeStatsBlock({
  mode,
  stats,
  localAttempts,
  highestStreak,
  modeLabel,
  labels,
  isStatsLoading,
}: {
  mode: GameMode;
  stats: PublicClassicStats | null;
  localAttempts: number;
  highestStreak: number;
  modeLabel: string;
  isStatsLoading: boolean;
  labels: {
    players: string;
    attempts: string;
    averageGuesses: string;
    highestStreak: string;
    yesterdaysDigimon: string;
  };
}) {
  const yesterdayAnswer = getYesterdayDailyAnswerForMode(mode);
  const yesterdayPuzzleNumber = getYesterdayDailyPuzzleNumber();

  return (
    <div className="rounded border border-white/15 bg-[#1a1a1a]/60 px-4 py-1">
      <p className="mb-1 border-b border-white/15 py-2 text-center text-xs font-bold uppercase tracking-wide text-white">
        {modeLabel}
      </p>
      <StatRow label={labels.attempts} value={localAttempts} />
      <StatRow
        label={labels.averageGuesses}
        value={formatAverage(stats?.averageAttempts, isStatsLoading)}
      />
      <StatRow
        label={labels.players}
        value={formatLoadedStat(stats?.players, isStatsLoading)}
      />
      <StatRow label={labels.highestStreak} value={highestStreak} />
      <StatRow
        label={labels.yesterdaysDigimon}
        value={
          <YesterdayDigimonValue
            puzzleNumber={yesterdayPuzzleNumber}
            name={yesterdayAnswer.name}
          />
        }
      />
    </div>
  );
}

type DailyStatsContentProps = {
  mode: GameMode | null;
};

export function DailyStatsContent({ mode }: DailyStatsContentProps) {
  const { settings, sessions } = useGameSettings();
  const t = useTranslations();
  const modes = useMemo(
    (): GameMode[] =>
      mode === null ? ["classic", "digivolutionpath"] : [mode],
    [mode],
  );
  const statLabels = {
    players: t.stats.playersDaily,
    attempts: t.stats.attempts,
    averageGuesses: t.stats.averageGuesses,
    highestStreak: t.stats.highestStreak,
    yesterdaysDigimon: t.stats.yesterdaysDigimon,
  };
  const [statsByMode, setStatsByMode] = useState<
    Partial<Record<GameMode, PublicClassicStats>>
  >({});
  const [highestStreakByMode, setHighestStreakByMode] = useState<
    Partial<Record<GameMode, number>>
  >({});
  const [loadedModes, setLoadedModes] = useState<Set<GameMode>>(() => new Set());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState(() => getMsUntilNextDailyDay());

  const refreshHighestStreaks = useCallback(() => {
    setHighestStreakByMode(
      Object.fromEntries(modes.map((m) => [m, getHighestStreak(m)])),
    );
  }, [modes]);

  useEffect(() => {
    setLoadedModes(new Set());
    setStatsByMode({});
    refreshHighestStreaks();
  }, [mode, refreshHighestStreaks]);

  useEffect(() => {
    refreshHighestStreaks();
    window.addEventListener("digidle-streak-updated", refreshHighestStreaks);
    return () =>
      window.removeEventListener("digidle-streak-updated", refreshHighestStreaks);
  }, [refreshHighestStreaks]);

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
    setLoadedModes(new Set(modes));
    const unavailable = entries.find(
      ([, stats]) => stats?.storage === "unavailable",
    )?.[1];
    setStorageWarning(unavailable?.storageMessage ?? null);
  }, [modes]);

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
        <ModeStatsBlock
          key={m}
          mode={m}
          stats={statsByMode[m] ?? null}
          localAttempts={getLocalAttemptCount(m, sessions)}
          highestStreak={highestStreakByMode[m] ?? 0}
          isStatsLoading={!loadedModes.has(m)}
          modeLabel={getModeLabel(settings.language, m)}
          labels={statLabels}
        />
      ))}
      <div className="rounded border border-white/15 bg-[#1a1a1a]/60 px-4 py-3 text-center">
        <p className="text-white/70">{t.stats.timeUntilNext}</p>
        <p className="mt-1 font-bold tabular-nums text-[#ffcb05]">
          {formatCountdown(remainingMs)}
          <span className="ml-1.5 font-normal text-white/60">{t.common.mdt}</span>
        </p>
      </div>
      <p className="text-center text-white/50">{t.stats.dailyNote}</p>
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
