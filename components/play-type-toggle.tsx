"use client";

import {
  useGameSettings,
  usePlayType,
  useTranslations,
} from "@/components/game-settings-provider";
import type { GameMode } from "@/lib/game-session";
import { togglePlayType } from "@/lib/play-type";

const panelTextButtonClass =
  "inline-flex h-9 min-w-[5.75rem] shrink-0 items-center justify-center whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b] px-3 text-[10px] font-bold uppercase tracking-wide text-white outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:min-w-[6.5rem] sm:px-3.5 sm:text-xs";

type PlayTypeToggleProps = {
  mode: GameMode;
};

export function PlayTypeToggle({ mode }: PlayTypeToggleProps) {
  const { settings, setSetting } = useGameSettings();
  const t = useTranslations();
  const playType = usePlayType(mode);

  const currentLabel =
    playType === "daily" ? t.panel.playTypeDaily : t.panel.playTypeUnlimited;
  const nextLabel =
    playType === "daily" ? t.panel.playTypeUnlimited : t.panel.playTypeDaily;

  return (
    <button
      type="button"
      onClick={(event) => {
        setSetting("playTypeByMode", {
          ...settings.playTypeByMode,
          [mode]: togglePlayType(playType),
        });
        event.currentTarget.blur();
      }}
      className={panelTextButtonClass}
      aria-pressed={playType === "unlimited"}
      aria-label={`${currentLabel}. ${t.panel.playTypeSwitchTo(nextLabel)}`}
    >
      {currentLabel}
    </button>
  );
}
