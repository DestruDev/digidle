"use client";

import Image from "next/image";
import { useState } from "react";
import { DailyStatsContent } from "@/components/daily-stats-content";
import { GameModal } from "@/components/game-modal";
import { HowToPlayContent } from "@/components/how-to-play-content";
import type { GameMode } from "@/lib/game-session";

const HOW_TO_PLAY_ICON_SRC = "/images/other/book icon.png";
const STATS_ICON_SRC = "/images/other/stats icon.png";

const panelIconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c9a86a]/60 bg-[#2b2b2b] outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:w-10";

type GamePanelActionsProps = {
  mode: GameMode;
};

export function GamePanelActions({ mode }: GamePanelActionsProps) {
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);

  return (
    <>
      <div className="mb-4 flex w-full flex-wrap items-center justify-center gap-2 rounded border border-[#c9a86a]/80 bg-[#232323] px-3 py-2 text-center text-[10px] text-white sm:gap-3 sm:text-xs">
        <button
          type="button"
          onClick={() => setHowToPlayOpen(true)}
          className={panelIconButtonClass}
          aria-haspopup="dialog"
          aria-expanded={howToPlayOpen}
          aria-label="How to play"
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
        <button
          type="button"
          onClick={() => setStatsOpen(true)}
          className={panelIconButtonClass}
          aria-haspopup="dialog"
          aria-expanded={statsOpen}
          aria-label="Stats"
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

      <GameModal
        open={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
        title="How to play"
      >
        <HowToPlayContent variant={mode} />
      </GameModal>

      <GameModal
        open={statsOpen}
        onClose={() => setStatsOpen(false)}
        title="Stats"
      >
        <DailyStatsContent mode={mode} />
      </GameModal>
    </>
  );
}
