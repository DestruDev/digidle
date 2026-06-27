"use client";

import { ClueButtonIcon } from "@/components/clue-button-icon";
import { useGameSettings, useTranslations } from "@/components/game-settings-provider";
import {
  DIGIVOLUTION_PATH_CLUES,
  getDigivolutionPathFirstLetter,
  isDigivolutionPathClueUnlocked,
  triesUntilDigivolutionPathClueUnlock,
  type DigivolutionPathClueId,
} from "@/lib/digivolution-path-clues";
import { getClueLabel } from "@/lib/i18n";
import type { Digimon } from "@/lib/digimon";

type DigivolutionPathCluePanelProps = {
  answer: Digimon;
  guessCount: number;
  silhouetteActive: boolean;
  onSilhouetteToggle: () => void;
  firstLetterActive: boolean;
  onFirstLetterToggle: () => void;
};

export function DigivolutionPathCluePanel({
  answer,
  guessCount,
  silhouetteActive,
  onSilhouetteToggle,
  firstLetterActive,
  onFirstLetterToggle,
}: DigivolutionPathCluePanelProps) {
  const { settings } = useGameSettings();
  const t = useTranslations();
  const showFirstLetter =
    firstLetterActive &&
    isDigivolutionPathClueUnlocked(
      guessCount,
      DIGIVOLUTION_PATH_CLUES.find((c) => c.id === "first-letter")!.unlockAt,
    );

  function isActive(id: DigivolutionPathClueId): boolean {
    return id === "silhouette" ? silhouetteActive : firstLetterActive;
  }

  function onToggle(id: DigivolutionPathClueId): void {
    if (id === "silhouette") onSilhouetteToggle();
    else onFirstLetterToggle();
  }

  return (
    <div className="mt-3 border-t border-white/10 pt-3" aria-label={t.game.bonusClues}>
      <ul className="grid grid-cols-2 gap-2 sm:gap-3">
        {DIGIVOLUTION_PATH_CLUES.map((clue) => {
          const unlocked = isDigivolutionPathClueUnlocked(
            guessCount,
            clue.unlockAt,
          );
          const remaining = triesUntilDigivolutionPathClueUnlock(
            guessCount,
            clue.unlockAt,
          );
          const active = isActive(clue.id);

          return (
            <li key={clue.id} className="min-w-0">
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => onToggle(clue.id)}
                className={`flex w-full flex-col items-center text-center outline-none transition-transform duration-200 ease-out ${
                  unlocked
                    ? "cursor-pointer hover:z-10 hover:scale-[1.06] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#ffcb05] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2b2b2b]"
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
                  <ClueButtonIcon
                    icon={"icon" in clue ? clue.icon : undefined}
                    iconSrc={"iconSrc" in clue ? clue.iconSrc : undefined}
                    unlocked={unlocked}
                  />
                </span>
                <span
                  className={`mt-2 text-[10px] leading-tight sm:text-[11px] ${
                    unlocked ? "text-white/90" : "text-white/55"
                  }`}
                >
                  {getClueLabel(settings.language, clue.id)}
                </span>
                <span className="mt-0.5 text-[9px] text-white/45 sm:text-[10px]">
                  {unlocked
                    ? active
                      ? t.game.tapToHide
                      : t.game.tapToView
                    : remaining === 1
                      ? t.game.inOneTry
                      : t.game.inNTries(remaining)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {showFirstLetter ? (
        <div className="mt-4 border-t border-white/15 pt-3">
          <p className="text-center text-[10px] font-bold uppercase tracking-wide text-[#ffcb05] sm:text-xs">
            {getClueLabel(settings.language, "first-letter")}
          </p>
          <p className="mt-2 text-center text-2xl font-bold text-white sm:text-3xl">
            {getDigivolutionPathFirstLetter(answer)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
