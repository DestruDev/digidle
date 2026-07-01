"use client";

import Image from "next/image";
import { useDailyStreak } from "@/components/use-daily-streak";
import { useTranslations } from "@/components/game-settings-provider";
import type { GameMode } from "@/lib/game-session";

const FIRE_ICON_SRC = "/images/other/fire icon.png";

const panelIconShellClass =
  "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c9a86a]/60 bg-[#2b2b2b] sm:h-10 sm:w-10";

const panelIconHoverLabelClass =
  "pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:text-xs";

type DailyStreakBadgeProps = {
  mode: GameMode;
};

function streakDigitClass(streak: number): string {
  if (streak >= 100) return "text-sm leading-none sm:text-base";
  if (streak >= 10) return "text-base leading-none sm:text-lg";
  return "text-lg leading-none sm:text-xl";
}

const streakNumberGlowStyle: React.CSSProperties = {
  color: "#000",
  textShadow: [
    "0 0 2px rgba(255,255,255,0.9)",
    "0 0 5px rgba(255,255,255,0.65)",
    "0 0 8px rgba(255,255,255,0.35)",
  ].join(", "),
};

export function DailyStreakBadge({ mode }: DailyStreakBadgeProps) {
  const t = useTranslations();
  const streak = useDailyStreak(mode);
  const streakLabel = t.panel.streakDays(streak);

  return (
    <div className="group relative">
      <span aria-hidden className={panelIconHoverLabelClass}>
        {streakLabel}
      </span>
      <div
        className={panelIconShellClass}
        role="img"
        aria-label={streakLabel}
        title={streakLabel}
      >
        <Image
          src={FIRE_ICON_SRC}
          alt=""
          width={28}
          height={28}
          aria-hidden
          className="h-7 w-7 object-contain sm:h-8 sm:w-8"
        />
        <span
          aria-hidden
          className={`absolute inset-0 flex translate-y-1 items-center justify-center font-bold sm:translate-y-1.5 ${streakDigitClass(streak)}`}
          style={streakNumberGlowStyle}
        >
          {streak}
        </span>
      </div>
    </div>
  );
}
