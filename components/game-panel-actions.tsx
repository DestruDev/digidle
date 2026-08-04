"use client";

import Image from "next/image";
import { useState } from "react";
import { DailyStatsContent } from "@/components/daily-stats-content";
import { DailyStreakBadge } from "@/components/daily-streak-badge";
import { GameModal } from "@/components/game-modal";
import { HowToPlayContent } from "@/components/how-to-play-content";
import { PlayTypeToggle } from "@/components/play-type-toggle";
import { UnlimitedPointsBadge } from "@/components/unlimited-points-badge";
import { UnlimitedStatsContent } from "@/components/unlimited-stats-content";
import {
  useGameSession,
  usePlayType,
  useTranslations,
} from "@/components/game-settings-provider";
import type { GameMode } from "@/lib/game-session";
import {
  createUnlimitedEconomy,
  normalizeUnlimitedEconomy,
} from "@/lib/unlimited-points";

const HOW_TO_PLAY_ICON_SRC = "/images/other/book icon.png";
const STATS_ICON_SRC = "/images/other/stats icon.png";

const panelIconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c9a86a]/60 bg-[#2b2b2b] outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:w-10";

const panelIconHoverLabelClass =
  "pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:text-xs";

const panelIconSlotClass = "relative h-9 w-9 shrink-0 sm:h-10 sm:w-10";

type GamePanelActionsProps = {
  mode: GameMode;
};

/** Info bar: play-type toggle, How to Play, Stats, and streak — rendered above bonus clues in both modes. */
export function GamePanelActions({ mode }: GamePanelActionsProps) {
  const t = useTranslations();
  const playType = usePlayType(mode);
  const session = useGameSession(mode);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const unlimitedEconomy =
    playType === "unlimited"
      ? normalizeUnlimitedEconomy(
          session.unlimitedEconomy ?? createUnlimitedEconomy(),
        )
      : null;

  return (
    <>
      <div className="relative mb-4 flex min-h-14 w-full items-center rounded border border-[#c9a86a]/80 bg-[#232323] px-3 py-2 text-[10px] text-white sm:min-h-[3.25rem] sm:text-xs">
        <div className="absolute left-3 top-1/2 z-10 -translate-y-1/2">
          <PlayTypeToggle mode={mode} />
        </div>
        <div className="mx-auto flex items-center gap-2 sm:gap-3">
          <div className="group relative">
            <span aria-hidden className={panelIconHoverLabelClass}>
              {t.panel.howToPlay}
            </span>
            <button
              type="button"
              onClick={() => setHowToPlayOpen(true)}
              className={panelIconButtonClass}
              aria-haspopup="dialog"
              aria-expanded={howToPlayOpen}
              aria-label={t.panel.howToPlay}
            >
              <Image
                src={HOW_TO_PLAY_ICON_SRC}
                alt=""
                width={28}
                height={28}
                aria-hidden
                className="h-7 w-7 object-contain brightness-0 invert"
              />
            </button>
          </div>
          <div className="group relative">
            <span aria-hidden className={panelIconHoverLabelClass}>
              {t.panel.stats}
            </span>
            <button
              type="button"
              onClick={() => setStatsOpen(true)}
              className={panelIconButtonClass}
              aria-haspopup="dialog"
              aria-expanded={statsOpen}
              aria-label={t.panel.stats}
            >
              <Image
                src={STATS_ICON_SRC}
                alt=""
                width={28}
                height={28}
                aria-hidden
                className="h-7 w-7 object-contain brightness-0 invert"
              />
            </button>
          </div>
          <div className={panelIconSlotClass}>
            {playType === "daily" ? <DailyStreakBadge mode={mode} /> : null}
          </div>
        </div>
        {unlimitedEconomy ? (
          <div className="absolute right-3 top-1/2 z-10 -translate-y-1/2">
            <UnlimitedPointsBadge
              points={unlimitedEconomy.points}
              streak={unlimitedEconomy.roundsWon}
            />
          </div>
        ) : null}
      </div>

      <GameModal
        open={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
        title={t.panel.howToPlayTitle}
      >
        <HowToPlayContent variant={mode} />
      </GameModal>

      <GameModal
        open={statsOpen}
        onClose={() => setStatsOpen(false)}
        title={t.panel.statsTitle}
      >
        {playType === "unlimited" ? (
          <UnlimitedStatsContent mode={mode} />
        ) : (
          <DailyStatsContent mode={mode} />
        )}
      </GameModal>
    </>
  );
}
