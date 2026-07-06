"use client";

import { usePathname } from "next/navigation";
import { useGameSettings } from "@/components/game-settings-provider";
import { DEV_OPTIONS_ENABLED } from "@/lib/dev-options";

export function GuessTargetDisplay() {
  const pathname = usePathname();
  const { sessions, settings } = useGameSettings();
  const answer =
    pathname === "/classic"
      ? sessions.classic[settings.playTypeByMode.classic]?.answer
      : pathname === "/digivolutionpath"
        ? sessions.digivolutionpath[settings.playTypeByMode.digivolutionpath]
            ?.answer
        : undefined;

  if (
    (pathname !== "/classic" && pathname !== "/digivolutionpath") ||
    !DEV_OPTIONS_ENABLED ||
    !answer
  ) {
    return null;
  }

  return (
    <div
      className="fixed top-3 right-3 z-30 max-w-[45vw] rounded border border-[#c9a86a]/80 bg-[#2b2b2b]/95 px-3 py-1.5 text-right text-[10px] font-bold text-[#ffcb05] shadow-lg backdrop-blur-sm sm:top-4 sm:right-4 sm:max-w-none sm:text-xs"
      title="Current guess target (dev)"
    >
      <span className="block text-[9px] font-normal uppercase tracking-wide text-white/60">
        Target
      </span>
      {answer.name}
    </div>
  );
}
