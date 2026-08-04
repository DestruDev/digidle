"use client";

import { useTranslations } from "@/components/game-settings-provider";
import { formatUnlimitedPoints } from "@/lib/unlimited-points";

type UnlimitedPointsBadgeProps = {
  points: number;
  streak: number;
};

function StatChip({
  label,
  value,
  ariaLabel,
  valueClassName,
}: {
  label: string;
  value: string;
  ariaLabel: string;
  valueClassName?: string;
}) {
  return (
    <div
      className="inline-flex h-9 min-w-[3.5rem] shrink-0 flex-col items-center justify-center rounded border border-[#c9a86a]/60 bg-[#2b2b2b] px-2 sm:h-10 sm:min-w-[4rem] sm:px-2.5"
      role="status"
      aria-label={ariaLabel}
    >
      <span className="text-[8px] font-bold uppercase leading-none tracking-wide text-white/55 sm:text-[9px]">
        {label}
      </span>
      <span
        className={`mt-0.5 text-[11px] font-bold tabular-nums leading-none sm:text-xs ${
          valueClassName ?? "text-[#ffcb05]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function UnlimitedPointsBadge({
  points,
  streak,
}: UnlimitedPointsBadgeProps) {
  const t = useTranslations();
  const scoreDisplay = formatUnlimitedPoints(points);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <StatChip
        label={t.game.points}
        value={scoreDisplay}
        ariaLabel={`${t.game.points}: ${scoreDisplay}`}
        valueClassName={points === 0 ? "text-[#e74c3c]" : "text-[#ffcb05]"}
      />
      <StatChip
        label={t.game.streak}
        value={String(streak)}
        ariaLabel={`${t.game.streak}: ${streak}`}
      />
    </div>
  );
}
