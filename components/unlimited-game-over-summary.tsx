"use client";

import { useTranslations } from "@/components/game-settings-provider";
import { formatUnlimitedPoints } from "@/lib/unlimited-points";

type UnlimitedGameOverSummaryProps = {
  bestScore: number;
  longestStreak: number;
};

export function UnlimitedGameOverSummary({
  bestScore,
  longestStreak,
}: UnlimitedGameOverSummaryProps) {
  const t = useTranslations();

  return (
    <div className="mx-auto mt-4 w-full max-w-sm space-y-1 px-1">
      <div className="flex items-center justify-between gap-4 text-sm font-semibold">
        <span className="text-white/70">{t.game.unlimitedGameOverFinalScore}</span>
        <span className="tabular-nums text-[#ffcb05]">
          {formatUnlimitedPoints(bestScore)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 text-sm font-semibold">
        <span className="text-white/70">
          {t.game.unlimitedGameOverLongestStreak}
        </span>
        <span className="tabular-nums text-[#ffcb05]">{longestStreak}</span>
      </div>
    </div>
  );
}
