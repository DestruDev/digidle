"use client";

import { DigimonPortrait } from "@/components/digimon-portrait";
import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { DevSetTargetButton } from "@/components/dev-set-target-button";
import { UnlimitedNewRandomButton } from "@/components/unlimited-new-random-button";
import { UnlimitedGameOverSummary } from "@/components/unlimited-game-over-summary";
import { DigivolutionPathPanel } from "@/components/digivolution-path-panel";
import { useDailyStatsSync } from "@/components/use-daily-stats-sync";
import { useDailyStreakSync } from "@/components/use-daily-streak";
import { useUnlimitedPlayerSync } from "@/components/use-unlimited-player-sync";
import { useSpriteRain } from "@/components/sprite-rain-provider";
import {
  useGameSession,
  useGameSettings,
  usePlayType,
  useTranslations,
} from "@/components/game-settings-provider";
import { findDigimonByName } from "@/lib/classic-game";
import {
  createDigivolutionPathSessionFields,
  evaluateDigivolutionGuess,
  getRandomAnswer,
  isIdenticalEvolutionParametersGuess,
} from "@/lib/digivolution-path-game";
import {
  getClassicFeedbackColors,
  getFeedbackRowStyles,
  digivolutionGuessToFeedbackTone,
} from "@/lib/classic-feedback-colors";
import { filterDigimonByPrefix, type Digimon } from "@/lib/digimon";
import { shouldTrackDailyStats } from "@/lib/classic-stats-client";
import { DEV_OPTIONS_ENABLED } from "@/lib/dev-options";
import { CORRECT_GUESS_SPRITE_COUNT } from "@/lib/sprite-rain";
import type { DigivolutionPathClueId } from "@/lib/digivolution-path-clues";
import {
  applyUnlimitedCorrectGuess,
  applyUnlimitedWrongGuess,
  beginUnlimitedNextRound,
  createUnlimitedEconomy,
  normalizeUnlimitedEconomy,
  purchaseUnlimitedHint,
} from "@/lib/unlimited-points";
import {
  notifyUnlimitedStatsUpdated,
  recordUnlimitedStatsEvent,
  syncUnlimitedStatsPeaks,
} from "@/lib/unlimited-stats";

export function DigivolutionPathGame() {
  const { settings, updateSession } = useGameSettings();
  const t = useTranslations();
  const playType = usePlayType("digivolutionpath");
  const { triggerSpriteRain } = useSpriteRain();
  const session = useGameSession("digivolutionpath");
  const { answer, evolvesFrom, evolvesTo, digivolutionGuesses } = session;
  const unlimitedEconomy =
    playType === "unlimited"
      ? normalizeUnlimitedEconomy(session.unlimitedEconomy)
      : null;
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const won = digivolutionGuesses.some((g) => g.correct);
  const gameOver = Boolean(unlimitedEconomy?.gameOver);
  const showIdenticalParametersMessage =
    !won &&
    digivolutionGuesses.length > 0 &&
    isIdenticalEvolutionParametersGuess(digivolutionGuesses[0]);
  const trackStats = shouldTrackDailyStats("digivolutionpath", answer.id, playType);
  const feedbackColors = getClassicFeedbackColors(settings.colorBlindMode);
  const guessedIds = useMemo(
    () => new Set(digivolutionGuesses.map((g) => g.guess.id)),
    [digivolutionGuesses],
  );
  const suggestions = useMemo(
    () => filterDigimonByPrefix(query, guessedIds),
    [query, guessedIds],
  );

  const showDropdown = open && query.trim().length > 0 && !won && !gameOver;

  useDailyStatsSync("digivolutionpath", digivolutionGuesses.length, won, trackStats);
  useDailyStreakSync("digivolutionpath", won, answer.id, playType);
  useUnlimitedPlayerSync(
    "digivolutionpath",
    digivolutionGuesses.length,
    playType === "unlimited",
  );

  const submitGuess = useCallback(
    (name?: string) => {
      if (won || gameOver) return;

      const trimmed = (name ?? query).trim();
      if (!trimmed) {
        setError(t.game.errorPickName);
        return;
      }
      const digimon = findDigimonByName(trimmed);
      if (!digimon) {
        setError(t.game.errorPickFromList);
        return;
      }
      if (guessedIds.has(digimon.id)) {
        setError(t.game.errorAlreadyGuessed);
        return;
      }
      setError(null);
      const result = evaluateDigivolutionGuess(
        digimon,
        answer,
        evolvesFrom,
        evolvesTo,
      );
      if (result.correct) {
        triggerSpriteRain(CORRECT_GUESS_SPRITE_COUNT);
      }

      updateSession("digivolutionpath", (current) => {
        const economy =
          playType === "unlimited"
            ? normalizeUnlimitedEconomy(current.unlimitedEconomy)
            : null;
        const nextEconomy = economy
          ? result.correct
            ? applyUnlimitedCorrectGuess(economy)
            : applyUnlimitedWrongGuess(economy)
          : null;
        if (nextEconomy) {
          recordUnlimitedStatsEvent("digivolutionpath", {
            score: nextEconomy.points,
            streak: nextEconomy.roundsWon,
            correct: result.correct,
            attemptsThisRun: current.digivolutionGuesses.length + 1,
          });
          notifyUnlimitedStatsUpdated();
        }

        return {
          ...current,
          digivolutionGuesses: [result, ...current.digivolutionGuesses],
          unlimitedEconomy: nextEconomy,
        };
      });

      setQuery("");
      setOpen(false);
      setHighlightIndex(-1);
      inputRef.current?.focus();
    },
    [
      query,
      won,
      gameOver,
      guessedIds,
      updateSession,
      answer,
      evolvesFrom,
      evolvesTo,
      triggerSpriteRain,
      playType,
      t,
    ],
  );

  const purchaseHint = useCallback(
    (clueId: DigivolutionPathClueId) => {
      if (playType !== "unlimited") return;
      updateSession("digivolutionpath", (current) => {
        const nextEconomy = purchaseUnlimitedHint(
          normalizeUnlimitedEconomy(current.unlimitedEconomy),
          clueId,
        );
        syncUnlimitedStatsPeaks("digivolutionpath", {
          score: nextEconomy.points,
          streak: nextEconomy.roundsWon,
        });
        notifyUnlimitedStatsUpdated();
        return {
          ...current,
          unlimitedEconomy: nextEconomy,
        };
      });
    },
    [playType, updateSession],
  );

  const submitFromDropdown = useCallback(
    (digimon: Digimon) => {
      submitGuess(digimon.name);
    },
    [submitGuess],
  );

  const submitCurrentInput = useCallback(() => {
    if (showDropdown && suggestions.length > 0) {
      const pick =
        highlightIndex >= 0 && suggestions[highlightIndex]
          ? suggestions[highlightIndex]
          : suggestions[0];
      submitFromDropdown(pick);
      return;
    }
    submitGuess();
  }, [
    showDropdown,
    suggestions,
    highlightIndex,
    submitFromDropdown,
    submitGuess,
  ]);

  const newRandomPuzzle = useCallback(() => {
    updateSession("digivolutionpath", (current) => {
      const nextAnswer = getRandomAnswer(current.answer.id);
      const { evolvesFrom: from, evolvesTo: to } =
        createDigivolutionPathSessionFields(nextAnswer);
      return {
        ...current,
        answer: nextAnswer,
        evolvesFrom: from,
        evolvesTo: to,
        digivolutionGuesses: [],
        unlimitedEconomy:
          playType === "unlimited"
            ? createUnlimitedEconomy()
            : current.unlimitedEconomy,
      };
    });
    setQuery("");
    setError(null);
    setOpen(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  }, [updateSession, playType]);

  const advanceUnlimitedRound = useCallback(() => {
    if (playType !== "unlimited") return;
    updateSession("digivolutionpath", (current) => {
      const economy = normalizeUnlimitedEconomy(current.unlimitedEconomy);
      if (economy.gameOver) return current;

      const nextAnswer = getRandomAnswer(current.answer.id);
      const { evolvesFrom: from, evolvesTo: to } =
        createDigivolutionPathSessionFields(nextAnswer);
      return {
        ...current,
        answer: nextAnswer,
        evolvesFrom: from,
        evolvesTo: to,
        digivolutionGuesses: [],
        unlimitedEconomy: beginUnlimitedNextRound(economy),
      };
    });
    setQuery("");
    setError(null);
    setOpen(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  }, [playType, updateSession]);

  useEffect(() => {
    setHighlightIndex(-1);
  }, [query]);

  useEffect(() => {
    if (!showDropdown) return;

    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setHighlightIndex(-1);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [showDropdown]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitCurrentInput();
      return;
    }

    if (!showDropdown) {
      if (e.key === "ArrowDown" && suggestions.length > 0) {
        setOpen(true);
        setHighlightIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) =>
        i < suggestions.length - 1 ? i + 1 : i,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => (i > 0 ? i - 1 : -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setHighlightIndex(-1);
    }
  };

  return (
    <div className="flex w-full flex-col items-center">
      {DEV_OPTIONS_ENABLED ? (
        <div className="fixed top-3 right-3 z-30 flex max-w-[60vw] flex-col items-end gap-2 sm:top-4 sm:right-4 sm:max-w-none">
          <div
            className="rounded border border-[#c9a86a]/80 bg-[#2b2b2b]/95 px-3 py-1.5 text-right text-[10px] font-bold text-[#ffcb05] shadow-lg backdrop-blur-sm sm:text-xs"
            title={t.game.targetDevTitle}
          >
            <span className="block text-[9px] font-normal uppercase tracking-wide text-white/60">
              {t.game.target}
            </span>
            {answer.name}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <DevSetTargetButton mode="digivolutionpath" />
          </div>
        </div>
      ) : null}

      <DigivolutionPathPanel
        evolvesFrom={evolvesFrom}
        evolvesTo={evolvesTo}
        answer={answer}
        won={won}
        guessCount={digivolutionGuesses.length}
        playType={playType}
        unlimitedEconomy={unlimitedEconomy}
        onPurchaseHint={purchaseHint}
      />

      {!won || playType === "unlimited" ? (
      <div className="flex w-full justify-center">
        <div
          ref={containerRef}
          className={`relative w-full max-w-sm${
            playType === "unlimited"
              ? " max-sm:flex max-sm:items-stretch max-sm:gap-2"
              : ""
          }${
            playType === "unlimited" && (won || gameOver) ? " min-h-[2.875rem]" : ""
          }`}
        >
          {playType === "unlimited" ? (
            <div className="absolute right-full top-0 mr-2 flex h-full min-h-[inherit] items-stretch max-sm:static max-sm:mr-0 max-sm:self-stretch">
              <UnlimitedNewRandomButton
                onClick={newRandomPuzzle}
                label={t.game.newRandom}
                confirmLabel={gameOver ? undefined : t.game.confirmReset}
                variant="danger"
              />
            </div>
          ) : null}
        <div className="relative min-w-0 flex-1">
        {!won && !gameOver ? (
        <form
          className="flex items-stretch gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submitCurrentInput();
          }}
        >
          <label htmlFor="digivolution-guess" className="sr-only">
            {t.game.guessPathLabel}
          </label>
          <input
            ref={inputRef}
            id="digivolution-guess"
            name="guess"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setError(null);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={t.game.guessPlaceholder}
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? listboxId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={
              highlightIndex >= 0
                ? `${listboxId}-option-${highlightIndex}`
                : undefined
            }
            className="min-w-0 flex-1 border-2 border-[#c9a86a]/60 bg-[#141414] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/50 focus:outline-none focus-visible:outline-none focus-visible:ring-0 disabled:opacity-60"
          />
          <button
            type="submit"
            aria-label={t.game.submitGuess}
            className="inline-flex shrink-0 items-center justify-center rounded border-2 border-[#c9a86a]/80 bg-[#ffcb05] px-3 py-2.5 shadow-[0_3px_0_#b8960a] transition hover:brightness-105 active:translate-y-px active:shadow-[0_2px_0_#b8960a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcb05] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
          >
            <Image
              src="/images/other/angle-circle-right-icon.png"
              alt=""
              width={24}
              height={24}
              aria-hidden
              className="h-6 w-6 object-contain brightness-0"
            />
          </button>
        </form>
        ) : playType === "unlimited" && won && !gameOver ? (
          <UnlimitedNewRandomButton
            onClick={advanceUnlimitedRound}
            label={t.game.nextDigimon}
            variant="primary"
          />
        ) : playType === "unlimited" && gameOver ? (
          <div
            className="flex min-h-[2.875rem] w-full items-center justify-center border-2 border-[#c9a86a]/60 bg-[#141414] px-3 py-2.5 text-center text-sm font-bold uppercase tracking-wide text-[#e74c3c]"
            role="status"
          >
            {t.game.unlimitedGameOver}
          </div>
        ) : null}

        {!won && error ? (
          <p
            className="mt-2 text-center text-base font-semibold"
            style={{ color: feedbackColors.miss }}
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {!won && showIdenticalParametersMessage ? (
          <p className="mt-2 text-center text-sm font-semibold text-[#ffcb05]">
            {t.game.identicalParameters}
          </p>
        ) : null}

        {!won && showDropdown ? (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute top-full z-20 mt-1 max-h-64 w-full overflow-y-auto border-2 border-[#2c72b6]/60 bg-[#1e1e1e] py-1 shadow-lg"
          >
            {suggestions.length > 0 ? (
              suggestions.map((digimon, index) => (
                <li
                  key={digimon.id}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={highlightIndex === index}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => submitFromDropdown(digimon)}
                    onMouseEnter={() => setHighlightIndex(index)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-white transition ${
                      highlightIndex === index
                        ? "bg-[#2c72b6]/40"
                        : "hover:bg-[#2c72b6]/25"
                    }`}
                  >
                    <span className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-md bg-black/20">
                      <DigimonPortrait
                        src={digimon.image}
                        sizes="36px"
                      />
                    </span>
                    <span>{digimon.name}</span>
                  </button>
                </li>
              ))
            ) : (
              <li
                className="px-3 py-2 text-sm text-white/60"
                role="presentation"
              >
                {t.common.noMatches}
              </li>
            )}
          </ul>
        ) : null}
        </div>
        </div>
      </div>
      ) : null}

      {playType === "unlimited" && gameOver ? (
        <UnlimitedGameOverSummary
          bestScore={unlimitedEconomy?.runBestScore ?? 0}
          longestStreak={unlimitedEconomy?.runBestStreak ?? 0}
        />
      ) : playType === "daily" && won ? (
        <p className="mt-4 text-center text-base font-bold text-[#ffcb05]">
          {t.game.winMessage}
        </p>
      ) : null}

      {digivolutionGuesses.length > 0 ? (
        <ul className="mt-8 flex w-full max-w-sm flex-col items-center gap-2.5">
          {digivolutionGuesses.map((result, index) => {
            const rowStyles = getFeedbackRowStyles(
              digivolutionGuessToFeedbackTone(result),
              settings.colorBlindMode,
            );
            return (
              <li
                key={`${result.guess.id}-${index}`}
                className="flex w-full flex-col items-center justify-center gap-2 rounded px-3 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_rgba(0,0,0,0.55),0_8px_16px_rgba(0,0,0,0.28)]"
                style={{ backgroundColor: rowStyles.backgroundColor }}
              >
                <span className="relative flex h-14 w-14 shrink-0 overflow-hidden rounded-md sm:h-[3.75rem] sm:w-[3.75rem]">
                  <DigimonPortrait
                    src={result.guess.image}
                    sizes="60px"
                  />
                </span>
                <p className="w-full text-center text-[11px] font-bold leading-tight text-white [overflow-wrap:anywhere] sm:text-xs">
                  {result.guess.name}
                </p>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
