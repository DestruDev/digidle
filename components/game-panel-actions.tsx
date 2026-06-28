"use client";

import Image from "next/image";
import { useState } from "react";
import { DailyStatsContent } from "@/components/daily-stats-content";
import { GameModal } from "@/components/game-modal";
import { GameSettingsModal } from "@/components/game-settings-modal";
import { HowToPlayContent } from "@/components/how-to-play-content";
import { useTranslations } from "@/components/game-settings-provider";
import type { GameMode } from "@/lib/game-session";

const HOW_TO_PLAY_ICON_SRC = "/images/other/book icon.png";
const SETTINGS_ICON_SRC = "/images/other/setting-line-icon.png";
const STATS_ICON_SRC = "/images/other/stats icon.png";

const panelIconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c9a86a]/60 bg-[#2b2b2b] outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:w-10";

const panelIconHoverLabelClass =
  "pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:text-xs";

type GamePanelActionsProps = {
  mode: GameMode;
};

export function GamePanelActions({ mode }: GamePanelActionsProps) {
  const t = useTranslations();
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);

  return (
    <>
      <div className="mb-4 flex w-full flex-wrap items-center justify-center gap-2 rounded border border-[#c9a86a]/80 bg-[#232323] px-3 py-2 text-center text-[10px] text-white sm:gap-3 sm:text-xs">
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
            {t.nav.settings}
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={panelIconButtonClass}
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            aria-label={t.nav.settings}
          >
            <Image
              src={SETTINGS_ICON_SRC}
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
      </div>

      <GameModal
        open={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
        title={t.panel.howToPlayTitle}
      >
        <HowToPlayContent variant={mode} />
      </GameModal>

      <GameSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <GameModal
        open={statsOpen}
        onClose={() => setStatsOpen(false)}
        title={t.panel.statsTitle}
      >
        <DailyStatsContent mode={mode} />
      </GameModal>
    </>
  );
}
