"use client";

import { useEffect, useState } from "react";
import { ClueButtonIcon } from "@/components/clue-button-icon";
import { useGameSettings, useTranslations } from "@/components/game-settings-provider";
import {
  DIGIVOLUTION_PATH_CLUES,
  getDigivolutionPathClueContent,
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
};

export function DigivolutionPathCluePanel({
  answer,
  guessCount,
  silhouetteActive,
  onSilhouetteToggle,
}: DigivolutionPathCluePanelProps) {
  const { settings } = useGameSettings();
  const t = useTranslations();
  const [activePanelClueId, setActivePanelClueId] = useState<
    Extract<DigivolutionPathClueId, "description" | "first-letter"> | null
  >(null);

  useEffect(() => {
    setActivePanelClueId(null);
  }, [answer.id]);

  const displayedPanelClueId =
    activePanelClueId &&
    DIGIVOLUTION_PATH_CLUES.some(
      (clue) =>
        clue.id === activePanelClueId &&
        isDigivolutionPathClueUnlocked(guessCount, clue.unlockAt),
    )
      ? activePanelClueId
      : null;

  function isActive(id: DigivolutionPathClueId): boolean {
    if (id === "silhouette") return silhouetteActive;
    return displayedPanelClueId === id;
  }

  function onToggle(id: DigivolutionPathClueId): void {
    if (id === "silhouette") {
      onSilhouetteToggle();
      return;
    }
    setActivePanelClueId((current) => (current === id ? null : id));
  }

  return (
    <div className="mt-3 border-t border-white/10 pt-3" aria-label={t.game.bonusClues}>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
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

      {displayedPanelClueId ? (
        <div className="mt-4 border-t border-white/15 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#ffcb05] sm:text-xs">
            {getClueLabel(settings.language, displayedPanelClueId)}
          </p>
          {displayedPanelClueId === "first-letter" ? (
            <p className="mt-2 text-center text-2xl font-bold text-white sm:text-3xl">
              {getDigivolutionPathClueContent(
                answer,
                displayedPanelClueId,
                settings.language,
              )}
            </p>
          ) : (
            <p className="mt-2 text-left text-[11px] leading-relaxed text-white/85 sm:text-xs">
              {getDigivolutionPathClueContent(
                answer,
                displayedPanelClueId,
                settings.language,
              )}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
