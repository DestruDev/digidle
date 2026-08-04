"use client";

import { useEffect, useState } from "react";
import {
  useGameSettings,
  usePlayType,
  useTranslations,
} from "@/components/game-settings-provider";
import type { GameMode } from "@/lib/game-session";
import {
  togglePlayType,
  UNLIMITED_MODE_ENABLED,
} from "@/lib/play-type";
import {
  hasSeenUnlimitedMode,
  markUnlimitedModeSeen,
} from "@/lib/unlimited-seen";

const panelButtonSizeClass =
  "inline-flex h-9 min-w-[5.75rem] shrink-0 items-center justify-center px-3 sm:h-10 sm:min-w-[6.5rem] sm:px-3.5";

const panelTextButtonClass =
  `${panelButtonSizeClass} relative whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b] text-[10px] font-bold uppercase tracking-wide text-white outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:text-xs`;

const panelDisabledButtonClass =
  `${panelButtonSizeClass} cursor-not-allowed flex-col gap-0.5 rounded border border-[#c9a86a]/40 bg-[#2b2b2b]/80 text-center`;

type PlayTypeToggleProps = {
  mode: GameMode;
};

export function PlayTypeToggle({ mode }: PlayTypeToggleProps) {
  const { settings, setSetting } = useGameSettings();
  const t = useTranslations();
  const playType = usePlayType(mode);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    if (!UNLIMITED_MODE_ENABLED) return;

    if (playType === "unlimited") {
      markUnlimitedModeSeen();
      setShowNew(false);
      return;
    }

    setShowNew(!hasSeenUnlimitedMode());
  }, [playType]);

  if (!UNLIMITED_MODE_ENABLED) {
    return (
      <span
        className={panelDisabledButtonClass}
        aria-disabled="true"
        aria-label={t.panel.playTypeUnlimitedComingSoon}
      >
        <span className="text-[10px] font-bold uppercase leading-none tracking-wide text-white/70 sm:text-xs">
          {t.panel.playTypeUnlimited}
        </span>
        <span className="text-[8px] font-bold uppercase leading-none tracking-wide text-white/50 sm:text-[9px]">
          {t.panel.playTypeComingSoon}
        </span>
      </span>
    );
  }

  const currentLabel =
    playType === "daily" ? t.panel.playTypeDaily : t.panel.playTypeUnlimited;
  const nextLabel =
    playType === "daily" ? t.panel.playTypeUnlimited : t.panel.playTypeDaily;
  const showNewBadge = showNew && playType === "daily";

  return (
    <button
      type="button"
      onClick={(event) => {
        const next = togglePlayType(playType);
        if (next === "unlimited") {
          markUnlimitedModeSeen();
          setShowNew(false);
        }
        setSetting("playTypeByMode", {
          ...settings.playTypeByMode,
          [mode]: next,
        });
        event.currentTarget.blur();
      }}
      className={panelTextButtonClass}
      aria-pressed={playType === "unlimited"}
      aria-label={
        showNewBadge
          ? `${currentLabel}. ${t.panel.playTypeNew}. ${t.panel.playTypeSwitchTo(nextLabel)}`
          : `${currentLabel}. ${t.panel.playTypeSwitchTo(nextLabel)}`
      }
    >
      {currentLabel}
      {showNewBadge ? (
        <span
          className="pointer-events-none absolute -right-1 -top-1.5 text-[8px] font-bold uppercase leading-none tracking-wide text-[#ffcb05] sm:-right-1.5 sm:-top-2 sm:text-[9px]"
          aria-hidden
        >
          {t.panel.playTypeNew}
        </span>
      ) : null}
    </button>
  );
}
