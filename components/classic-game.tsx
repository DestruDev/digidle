"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ClassicGuessResults } from "@/components/classic-guess-results";
import {
  useGameSession,
  useGameSettings,
} from "@/components/game-settings-provider";
import {
  evaluateGuess,
  findDigimonByName,
  formatCountdown,
  getMsUntilNextDailyDay,
  getRandomAnswer,
} from "@/lib/classic-game";
import { filterDigimonByPrefix, type Digimon } from "@/lib/digimon";

const MAX_SUGGESTIONS = 8;

function NextDigimonCountdown() {
  const [remainingMs, setRemainingMs] = useState(() => getMsUntilNextDailyDay());

  useEffect(() => {
    const tick = () => setRemainingMs(getMsUntilNextDailyDay());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <p className="mt-1 text-center text-xs text-foreground/70">
        Time until next Digimon: {formatCountdown(remainingMs)}
      </p>
      <p className="mt-0.5 flex items-center justify-center gap-1.5 text-xs text-foreground/70">
        <span>Time zone:</span>
        <Image
          src="/images/other/united-states-flag-icon.png"
          alt=""
          width={16}
          height={16}
          aria-hidden
          className="h-4 w-4 shrink-0 rounded-sm object-cover"
        />
        <span>MDT (UTC-6)</span>
      </p>
    </>
  );
}

export function ClassicGame() {
  const { settings, updateSession } = useGameSettings();
  const { guesses } = useGameSession("classic");
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const won = guesses.some((g) => g.correct.name);
  const guessedIds = useMemo(
    () => new Set(guesses.map((g) => g.guess.id)),
    [guesses],
  );
  const suggestions = useMemo(
    () => filterDigimonByPrefix(query, MAX_SUGGESTIONS, guessedIds),
    [query, guessedIds],
  );

  const showDropdown = open && query.trim().length > 0 && !won;

  const submitGuess = useCallback(
    (name?: string) => {
      if (won) return;

      const digimon = findDigimonByName(name ?? query);
      if (!digimon) {
        setError("Pick a Digimon from the list.");
        return;
      }
      if (guessedIds.has(digimon.id)) {
        setError("Already guessed.");
        return;
      }
      setError(null);
      updateSession("classic", (session) => ({
        ...session,
        guesses: [evaluateGuess(digimon, session.answer), ...session.guesses],
      }));
      setQuery("");
      setOpen(false);
      setHighlightIndex(-1);
      inputRef.current?.focus();
    },
    [query, won, guessedIds, updateSession],
  );

  const submitFromDropdown = useCallback(
    (digimon: Digimon) => {
      submitGuess(digimon.name);
    },
    [submitGuess],
  );

  const newRandomPuzzle = useCallback(() => {
    updateSession("classic", (session) => ({
      ...session,
      answer: getRandomAnswer(session.answer.id),
      guesses: [],
    }));
    setQuery("");
    setError(null);
    setOpen(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  }, [updateSession]);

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
      <div ref={containerRef} className="relative w-full max-w-sm">
        <form
          className="flex items-stretch gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submitGuess();
          }}
        >
          <label htmlFor="classic-guess" className="sr-only">
            Guess the Digimon
          </label>
          <input
            ref={inputRef}
            id="classic-guess"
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
            placeholder={won ? "You got it!" : "Guess the Digimon..."}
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
            className="min-w-0 flex-1 border-2 border-foreground/25 bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-foreground/50 focus-visible:border-[#2c72b6] focus-visible:ring-2 focus-visible:ring-[#2c72b6]/30 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={won}
            className="shrink-0 rounded bg-[#2c72b6] px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#1a4a7a] transition hover:brightness-110 active:translate-y-px active:shadow-[0_2px_0_#1a4a7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
          >
            GO
          </button>
        </form>

        {error ? (
          <p className="mt-2 text-center text-xs text-[#b83a3a]" role="alert">
            {error}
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
                      <Image
                        src={digimon.image}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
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
        <div className="mt-4 text-center">
          <p className="text-sm font-bold text-[#3d9c46]">
            Correct! Come back tomorrow for a new Digimon.
          </p>
          <NextDigimonCountdown />
        </div>
      ) : null}

      {settings.showRandomButton ? (
        <button
          type="button"
          onClick={newRandomPuzzle}
          className="mt-4 rounded border border-foreground/25 px-4 py-2 text-xs hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          New random Digimon
        </button>
      ) : null}

      <ClassicGuessResults guesses={guesses} />
    </div>
  );
}