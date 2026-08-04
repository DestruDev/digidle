"use client";

import { useEffect, useState } from "react";
import { ClueButtonIcon } from "@/components/clue-button-icon";
import { GamePanelActions } from "@/components/game-panel-actions";
import {
  useGameSettings,
  useTranslations,
} from "@/components/game-settings-provider";
import {
  CLASSIC_CLUES,
  getClassicClueContent,
  isClassicClueUnlocked,
  triesUntilUnlock,
  type ClassicClueId,
} from "@/lib/classic-clues";
import { getClueLabel } from "@/lib/i18n";
import type { Digimon } from "@/lib/digimon";
import type { PlayType } from "@/lib/play-type";
import {
  canAffordUnlimitedHint,
  getUnlimitedHintCost,
  hasPurchasedUnlimitedHint,
  type UnlimitedEconomy,
} from "@/lib/unlimited-points";

type ClassicCluePanelProps = {
  answer: Digimon;
  guessCount: number;
  playType: PlayType;
  unlimitedEconomy?: UnlimitedEconomy | null;
  onPurchaseHint?: (clueId: ClassicClueId) => void;
};

export function ClassicCluePanel({
  answer,
  guessCount,
  playType,
  unlimitedEconomy = null,
  onPurchaseHint,
}: ClassicCluePanelProps) {
  const { settings } = useGameSettings();
  const t = useTranslations();
  const [activeClueId, setActiveClueId] = useState<ClassicClueId | null>(null);
  const isUnlimited = playType === "unlimited";

  useEffect(() => {
    setActiveClueId(null);
  }, [answer.id]);

  function isUnlocked(clueId: ClassicClueId, unlockAt: number): boolean {
    if (isUnlimited && unlimitedEconomy) {
      return hasPurchasedUnlimitedHint(unlimitedEconomy, clueId);
    }
    return isClassicClueUnlocked(guessCount, unlockAt);
  }

  const displayedClueId =
    activeClueId &&
    CLASSIC_CLUES.some(
      (clue) => clue.id === activeClueId && isUnlocked(clue.id, clue.unlockAt),
    )
      ? activeClueId
      : null;

  function onClueClick(clueId: ClassicClueId, unlockAt: number): void {
    if (isUnlimited && unlimitedEconomy) {
      if (!hasPurchasedUnlimitedHint(unlimitedEconomy, clueId)) {
        if (unlimitedEconomy.gameOver) return;
        if (!canAffordUnlimitedHint(unlimitedEconomy, clueId)) return;
        onPurchaseHint?.(clueId);
        setActiveClueId(clueId);
        return;
      }
    } else if (!isClassicClueUnlocked(guessCount, unlockAt)) {
      return;
    }

    setActiveClueId((current) => (current === clueId ? null : clueId));
  }

  return (
    <section
      className="mb-5 w-full rounded border border-[#c9a86a]/80 bg-[#2b2b2b] px-4 py-4 shadow-lg"
      aria-label={t.game.bonusClues}
    >
      {/* Info bar */}
      <GamePanelActions mode="classic" />
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {CLASSIC_CLUES.map((clue) => {
          const unlocked = isUnlocked(clue.id, clue.unlockAt);
          const remaining = triesUntilUnlock(guessCount, clue.unlockAt);
          const isActive = displayedClueId === clue.id;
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
                onClick={() => onClueClick(clue.id, clue.unlockAt)}
                className={`flex w-full flex-col items-center text-center outline-none transition-transform duration-200 ease-out ${
                  interactive
                    ? "cursor-pointer hover:z-10 hover:scale-[1.06] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#ffcb05] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2b2b2b]"
                    : "cursor-default"
                }`}
                aria-expanded={unlocked && isActive}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg leading-none sm:h-14 sm:w-14 sm:text-xl ${
                    unlocked
                      ? isActive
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
                      ? isActive
                        ? t.game.tapToHide
                        : t.game.tapToView
                      : canAfford && !unlimitedEconomy?.gameOver
                        ? `${t.game.pointsCost(cost)} · ${t.game.buyHint}`
                        : `${t.game.pointsCost(cost)} · ${t.game.cannotAffordHint}`
                    : unlocked
                      ? isActive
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

      {displayedClueId ? (
        <div className="mt-4 border-t border-white/15 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#ffcb05] sm:text-xs">
            {getClueLabel(settings.language, displayedClueId)}
          </p>
          <p className="mt-2 text-left text-[11px] leading-relaxed text-white/85 sm:text-xs">
            {getClassicClueContent(answer, displayedClueId, settings.language)}
          </p>
        </div>
      ) : null}
    </section>
  );
}
