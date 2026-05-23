"use client";

import { useState } from "react";
import { GameModal } from "@/components/game-modal";
import { HowToPlayContent } from "@/components/how-to-play-content";

export function GuessDigimonHelp() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mt-4 flex items-center justify-center gap-2">
        <p className="text-center text-[11px] leading-relaxed text-foreground/75 sm:text-xs">
          Guess the Digimon!
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-foreground/30 bg-foreground/10 text-[11px] font-bold text-foreground/90 outline-none transition hover:bg-foreground/15 focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-7 sm:w-7 sm:text-xs"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="How to play"
        >
          ?
        </button>
      </div>

      <GameModal open={open} onClose={() => setOpen(false)} title="How to play">
        <HowToPlayContent />
      </GameModal>
    </>
  );
}
