"use client";

import { triesUntilSilhouetteUnlock } from "@/lib/digivolution-path-clues";

type DigivolutionPathSilhouetteClueProps = {
  guessCount: number;
  unlocked: boolean;
  active: boolean;
  onToggle: () => void;
};

export function DigivolutionPathSilhouetteClue({
  guessCount,
  unlocked,
  active,
  onToggle,
}: DigivolutionPathSilhouetteClueProps) {
  const remaining = triesUntilSilhouetteUnlock(guessCount);

  return (
    <div className="mt-3 border-t border-white/10 pt-3" aria-label="Silhouette clue">
      <ul className="flex justify-center">
        <li className="min-w-0">
          <button
            type="button"
            disabled={!unlocked}
            onClick={onToggle}
            className={`flex w-full flex-col items-center text-center outline-none transition ${
              unlocked
                ? "cursor-pointer focus-visible:ring-2 focus-visible:ring-[#ffcb05] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2b2b2b]"
                : "cursor-default"
            }`}
            aria-expanded={unlocked && active}
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg leading-none sm:h-14 sm:w-14 sm:text-xl ${
                unlocked
                  ? active
                    ? "border-[#ffcb05] bg-[#ffcb05]/15 text-[#ffcb05] shadow-[0_0_10px_rgba(255,203,5,0.35)]"
                    : "border-[#ffcb05]/70 bg-[#ffcb05]/10 text-[#ffcb05]"
                  : "border-white/25 bg-white/5 text-white/45"
              }`}
              aria-hidden
            >
              ◐
            </span>
            <span
              className={`mt-2 text-[10px] leading-tight sm:text-[11px] ${
                unlocked ? "text-white/90" : "text-white/55"
              }`}
            >
              Silhouette
            </span>
            <span className="mt-0.5 text-[9px] text-white/45 sm:text-[10px]">
              {unlocked
                ? active
                  ? "Tap to hide"
                  : "Tap to view"
                : remaining === 1
                  ? "In 1 try"
                  : `In ${remaining} tries`}
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}
