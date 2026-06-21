"use client";

import { DigimonPortrait } from "@/components/digimon-portrait";
import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { DevSetTargetButton } from "@/components/dev-set-target-button";
import { notifyStatsUpdated } from "@/components/daily-stats-content";
import { DigivolutionPathPanel } from "@/components/digivolution-path-panel";
import { useDailyStatsSync } from "@/components/use-daily-stats-sync";
import { useSpriteRain } from "@/components/sprite-rain-provider";
import {
  useGameSession,
  useGameSettings,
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
import { resetClassicStats, shouldTrackDailyStats } from "@/lib/classic-stats-client";
import { CORRECT_GUESS_SPRITE_COUNT } from "@/lib/sprite-rain";

export function DigivolutionPathGame() {
  const { settings, updateSession } = useGameSettings();
  const { triggerSpriteRain } = useSpriteRain();
  const { answer, evolvesFrom, evolvesTo, digivolutionGuesses } =
    useGameSession("digivolutionpath");
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const won = digivolutionGuesses.some((g) => g.correct);
  const showIdenticalParametersMessage =
    !won &&
    digivolutionGuesses.length > 0 &&
    isIdenticalEvolutionParametersGuess(digivolutionGuesses[0]);
  const trackStats = shouldTrackDailyStats("digivolutionpath", answer.id, settings);
  const feedbackColors = getClassicFeedbackColors(settings.colorBlindMode);
  const guessedIds = useMemo(
    () => new Set(digivolutionGuesses.map((g) => g.guess.id)),
    [digivolutionGuesses],
  );
  const suggestions = useMemo(
    () => filterDigimonByPrefix(query, guessedIds),
    [query, guessedIds],
  );

  const showDropdown = open && query.trim().length > 0 && !won;

  useDailyStatsSync("digivolutionpath", digivolutionGuesses.length, won, trackStats);

  const submitGuess = useCallback(
    (name?: string) => {
      if (won) return;

      const trimmed = (name ?? query).trim();
      if (!trimmed) {
        setError("Pick a Digimon name.");
        return;
      }
      const digimon = findDigimonByName(trimmed);
      if (!digimon) {
        setError("Pick a Digimon from the list.");
        return;
      }
      if (guessedIds.has(digimon.id)) {
        setError("Already guessed.");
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
      updateSession("digivolutionpath", (session) => ({
        ...session,
        digivolutionGuesses: [result, ...session.digivolutionGuesses],
      }));
      setQuery("");
      setOpen(false);
      setHighlightIndex(-1);
      inputRef.current?.focus();
    },
    [query, won, guessedIds, updateSession, answer, evolvesFrom, evolvesTo, triggerSpriteRain],
  );

  const submitFromDropdown = useCallback(
    (digimon: Digimon) => {
      submitGuess(digimon.name);
    },
    [submitGuess],
  );

  const newRandomPuzzle = useCallback(() => {
    updateSession("digivolutionpath", (session) => {
      const nextAnswer = getRandomAnswer(session.answer.id);
      const { evolvesFrom: from, evolvesTo: to } =
        createDigivolutionPathSessionFields(nextAnswer);
      return {
        ...session,
        answer: nextAnswer,
        evolvesFrom: from,
        evolvesTo: to,
        digivolutionGuesses: [],
      };
    });
    setQuery("");
    setError(null);
    setOpen(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
    void resetClassicStats("digivolutionpath").then(() => {
      notifyStatsUpdated();
    });
  }, [updateSession]);

  const showDevTopRight =
    settings.showGuessTarget ||
    settings.showRandomButton ||
    settings.showSetTargetButton;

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
      if (showDropdown && highlightIndex >= 0 && suggestions[highlightIndex]) {
        submitFromDropdown(suggestions[highlightIndex]);
        return;
      }
      submitGuess();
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
      {showDevTopRight ? (
        <div className="fixed top-3 right-3 z-30 flex max-w-[60vw] flex-col items-end gap-2 sm:top-4 sm:right-4 sm:max-w-none">
          {settings.showGuessTarget ? (
            <div
              className="rounded border border-[#c9a86a]/80 bg-[#2b2b2b]/95 px-3 py-1.5 text-right text-[10px] font-bold text-[#ffcb05] shadow-lg backdrop-blur-sm sm:text-xs"
              title="Current guess target (dev)"
            >
              <span className="block text-[9px] font-normal uppercase tracking-wide text-white/60">
                Target
              </span>
              {answer.name}
            </div>
          ) : null}

          {settings.showRandomButton || settings.showSetTargetButton ? (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {settings.showRandomButton ? (
                <button
                  type="button"
                  onClick={newRandomPuzzle}
                  className="rounded border border-foreground/25 bg-[#2b2b2b]/95 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-sm hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-xs"
                >
                  New random
                </button>
              ) : null}
              <DevSetTargetButton mode="digivolutionpath" />
            </div>
          ) : null}
        </div>
      ) : null}

      <DigivolutionPathPanel
        evolvesFrom={evolvesFrom}
        evolvesTo={evolvesTo}
        answer={answer}
        won={won}
        guessCount={digivolutionGuesses.length}
      />

      <div ref={containerRef} className="relative w-full max-w-sm">
        <form
          className="flex items-stretch gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submitGuess();
          }}
        >
          <label htmlFor="digivolution-guess" className="sr-only">
            Guess a Digimon on the path
          </label>
          <input
            ref={inputRef}
            id="digivolution-guess"
            name="guess"
            type="text"
            value={query}
            disabled={won}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setError(null);
            }}
            onFocus={() => !won && setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={won ? "You got it!" : "Guess a Digimon..."}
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
            disabled={won}
            aria-label="Submit guess"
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

        {error ? (
          <p
            className="mt-2 text-center text-xs"
            style={{ color: feedbackColors.miss }}
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {showIdenticalParametersMessage ? (
          <p
            className="mt-2 text-center text-xs font-semibold"
            style={{ color: feedbackColors.duplicate }}
          >
            You guessed a Digimon with the exact parameters!
          </p>
        ) : null}

        {showDropdown ? (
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
                No matches
              </li>
            )}
          </ul>
        ) : null}
      </div>

      {won ? (
        <p
          className="mt-4 text-center text-sm font-bold"
          style={{ color: feedbackColors.match }}
        >
          Correct! Come back tomorrow for a new Digimon.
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
                className="flex w-full flex-col items-center justify-center gap-2 rounded border px-3 py-3.5"
                style={rowStyles}
              >
                <span className="relative flex h-14 w-14 shrink-0 overflow-hidden rounded-md bg-black/20 sm:h-[3.75rem] sm:w-[3.75rem]">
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
