"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "@/components/game-settings-provider";
import type { GameMode } from "@/lib/game-session";
import {
  formatUnlimitedStatScore,
  getUnlimitedModeStats,
  type UnlimitedModeStats,
} from "@/lib/unlimited-stats";
import { fetchUnlimitedPlayers } from "@/lib/unlimited-stats-client";

const POLL_MS = 15_000;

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

function formatPlayers(
  players: number | null,
  loading: boolean,
): string | number {
  if (loading) return "...";
  if (players === null) return "—";
  return players;
}

type UnlimitedStatsContentProps = {
  mode: GameMode;
};

export function UnlimitedStatsContent({ mode }: UnlimitedStatsContentProps) {
  const t = useTranslations();
  const [stats, setStats] = useState<UnlimitedModeStats>(() =>
    getUnlimitedModeStats(mode),
  );
  const [players, setPlayers] = useState<number | null>(null);
  const [playersLoading, setPlayersLoading] = useState(true);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const refreshLocal = useCallback(() => {
    setStats(getUnlimitedModeStats(mode));
  }, [mode]);

  const refreshPlayers = useCallback(async () => {
    const result = await fetchUnlimitedPlayers(mode);
    if (!result) {
      setPlayers(null);
      setPlayersLoading(false);
      return;
    }
    setPlayers(result.players);
    setStorageWarning(result.storageMessage ?? null);
    setPlayersLoading(false);
  }, [mode]);

  useEffect(() => {
    refreshLocal();
  }, [refreshLocal]);

  useEffect(() => {
    setPlayersLoading(true);
    void refreshPlayers();
    const id = window.setInterval(() => {
      void refreshPlayers();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [refreshPlayers]);

  useEffect(() => {
    const onUpdate = () => {
      refreshLocal();
      void refreshPlayers();
    };
    window.addEventListener("digidle-unlimited-stats-updated", onUpdate);
    return () =>
      window.removeEventListener("digidle-unlimited-stats-updated", onUpdate);
  }, [refreshLocal, refreshPlayers]);

  const modeLabel =
    mode === "classic" ? t.tabs.classic : t.tabs.digipath;

  return (
    <div className="space-y-4" aria-live="polite">
      <div className="rounded border border-white/15 bg-[#1a1a1a]/60 px-4 py-1">
        <p className="mb-1 border-b border-white/15 py-2 text-center text-xs font-bold uppercase tracking-wide text-white">
          {t.panel.playTypeUnlimited} ({modeLabel})
        </p>
        <StatRow
          label={t.stats.totalDigimonGuessed}
          value={stats.roundsCompleted}
        />
        <StatRow
          label={t.stats.playersUnlimited}
          value={formatPlayers(players, playersLoading)}
        />
        <StatRow
          label={t.stats.highestScore}
          value={formatUnlimitedStatScore(stats.highestScore)}
        />
        <StatRow
          label={t.stats.highestStreak}
          value={stats.highestStreak}
        />
      </div>
      {storageWarning ? (
        <p className="text-center text-white/50">{storageWarning}</p>
      ) : (
        <p className="text-center text-white/50">{t.stats.unlimitedNote}</p>
      )}
    </div>
  );
}
