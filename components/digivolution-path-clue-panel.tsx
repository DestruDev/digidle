"use client";

import { useEffect, useState } from "react";
import { ClueButtonIcon } from "@/components/clue-button-icon";
import {
  useGameSettings,
  useTranslations,
} from "@/components/game-settings-provider";
import {
  DIGIVOLUTION_PATH_CLUES,
  getDigivolutionPathClueContent,
  isDigivolutionPathClueUnlocked,
  triesUntilDigivolutionPathClueUnlock,
  type DigivolutionPathClueId,
} from "@/lib/digivolution-path-clues";
import { getClueLabel } from "@/lib/i18n";
import type { Digimon } from "@/lib/digimon";
import type { PlayType } from "@/lib/play-type";
import {
  canAffordUnlimitedHint,
  getUnlimitedHintCost,
  hasPurchasedUnlimitedHint,
  type UnlimitedEconomy,
} from "@/lib/unlimited-points";

type DigivolutionPathCluePanelProps = {
  answer: Digimon;
  guessCount: number;
  playType: PlayType;
  silhouetteActive: boolean;
  onSilhouetteToggle: () => void;
  unlimitedEconomy?: UnlimitedEconomy | null;
  onPurchaseHint?: (clueId: DigivolutionPathClueId) => void;
};

export function DigivolutionPathCluePanel({
  answer,
  guessCount,
  playType,
  silhouetteActive,
  onSilhouetteToggle,
  unlimitedEconomy = null,
  onPurchaseHint,
}: DigivolutionPathCluePanelProps) {
  const { settings } = useGameSettings();
  const t = useTranslations();
  const [activePanelClueId, setActivePanelClueId] = useState<
    Extract<DigivolutionPathClueId, "description" | "first-letter"> | null
  >(null);
  const isUnlimited = playType === "unlimited";

  useEffect(() => {
    setActivePanelClueId(null);
  }, [answer.id]);

  function isUnlocked(clueId: DigivolutionPathClueId, unlockAt: number): boolean {
    if (isUnlimited && unlimitedEconomy) {
      return hasPurchasedUnlimitedHint(unlimitedEconomy, clueId);
    }
    return isDigivolutionPathClueUnlocked(guessCount, unlockAt);
  }

  const displayedPanelClueId =
    activePanelClueId &&
    DIGIVOLUTION_PATH_CLUES.some(
      (clue) =>
        clue.id === activePanelClueId && isUnlocked(clue.id, clue.unlockAt),
    )
      ? activePanelClueId
      : null;

  function isActive(id: DigivolutionPathClueId): boolean {
    if (id === "silhouette") return silhouetteActive;
    return displayedPanelClueId === id;
  }

  function onToggle(id: DigivolutionPathClueId, unlockAt: number): void {
    if (isUnlimited && unlimitedEconomy) {
      if (!hasPurchasedUnlimitedHint(unlimitedEconomy, id)) {
        if (unlimitedEconomy.gameOver) return;
        if (!canAffordUnlimitedHint(unlimitedEconomy, id)) return;
        onPurchaseHint?.(id);
        if (id === "silhouette") {
          if (!silhouetteActive) onSilhouetteToggle();
        } else {
          setActivePanelClueId(id);
        }
        return;
      }
    } else if (!isDigivolutionPathClueUnlocked(guessCount, unlockAt)) {
      return;
    }

    if (id === "silhouette") {
      onSilhouetteToggle();
      return;
    }
    setActivePanelClueId((current) => (current === id ? null : id));
  }

  return (
    <div aria-label={t.game.bonusClues}>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {DIGIVOLUTION_PATH_CLUES.map((clue) => {
          const unlocked = isUnlocked(clue.id, clue.unlockAt);
          const remaining = triesUntilDigivolutionPathClueUnlock(
            guessCount,
            clue.unlockAt,
          );
          const active = isActive(clue.id);
          const cost = getUnlimitedHintCost(clue.id);
          const canAfford =
            !isUnlimited ||
            !unlimitedEconomy ||
            canAffordUnlimitedHint(unlimitedEconomy, clue.id);
          const disabled =
            isUnlimited && unlimitedEconomy
              ? !unlocked &&
                (unlimitedEconomy.gameOver || !canAfford)
              : !unlocked;
          const interactive = !disabled;

          return (
            <li key={clue.id} className="min-w-0">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onToggle(clue.id, clue.unlockAt)}
                className={`flex w-full flex-col items-center text-center outline-none transition-transform duration-200 ease-out ${
                  interactive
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
                      : interactive
                        ? "border-[#c9a86a]/60 bg-[#2b2b2b] text-white/70"
                        : "border-white/25 bg-white/5 text-white/45"
                  }`}
                  aria-hidden
                >
                  <ClueButtonIcon
                    icon={"icon" in clue ? clue.icon : undefined}
                    iconSrc={"iconSrc" in clue ? clue.iconSrc : undefined}
                    unlocked={unlocked || interactive}
                  />
                </span>
                <span
                  className={`mt-2 text-[10px] leading-tight sm:text-[11px] ${
                    unlocked || interactive ? "text-white/90" : "text-white/55"
                  }`}
                >
                  {getClueLabel(settings.language, clue.id)}
                </span>
                <span className="mt-0.5 text-[9px] text-white/45 sm:text-[10px]">
                  {isUnlimited
                    ? unlocked
                      ? active
                        ? t.game.tapToHide
                        : t.game.tapToView
                      : canAfford && !unlimitedEconomy?.gameOver
                        ? `${t.game.pointsCost(cost)} · ${t.game.buyHint}`
                        : `${t.game.pointsCost(cost)} · ${t.game.cannotAffordHint}`
                    : unlocked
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
