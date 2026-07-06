"use client";

import { DigimonPortrait } from "@/components/digimon-portrait";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { notifyStatsUpdated } from "@/components/daily-stats-content";
import { GameModal } from "@/components/game-modal";
import {
  useGameSettings,
  usePlayType,
  useTranslations,
} from "@/components/game-settings-provider";
import { findDigimonByName } from "@/lib/classic-game";
import { createDigivolutionPathSessionFields } from "@/lib/digivolution-path-game";
import { DEV_OPTIONS_ENABLED } from "@/lib/dev-options";
import { resetClassicStats } from "@/lib/classic-stats-client";
import { isDailyPlayType } from "@/lib/play-type";
import type { GameMode } from "@/lib/game-session";
import { filterDigimonByPrefix, type Digimon } from "@/lib/digimon";

const devButtonClass =
  "rounded border border-[#c9a86a]/80 bg-[#2b2b2b]/95 px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-sm transition hover:bg-[#383838] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

export function DevSetTargetButton({ mode }: { mode: GameMode }) {
  const { updateSession } = useGameSettings();
  const playType = usePlayType(mode);
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [listOpen, setListOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dropdownRect, setDropdownRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const suggestions = useMemo(
    () => filterDigimonByPrefix(query),
    [query],
  );
  const showDropdown = open && listOpen && query.trim().length > 0;

  const closeModal = useCallback(() => {
    setOpen(false);
    setQuery("");
    setListOpen(false);
    setHighlightIndex(-1);
    setError(null);
  }, []);

  const applyTarget = useCallback(
    (digimon: Digimon) => {
      if (mode === "classic") {
        updateSession("classic", (session) => ({
          ...session,
          answer: digimon,
          guesses: [],
        }));
        void (isDailyPlayType(playType)
          ? resetClassicStats("classic").then(() => {
              notifyStatsUpdated();
            })
          : Promise.resolve());
      } else {
        const { evolvesFrom, evolvesTo } =
          createDigivolutionPathSessionFields(digimon);
        updateSession("digivolutionpath", (session) => ({
          ...session,
          answer: digimon,
          evolvesFrom,
          evolvesTo,
          digivolutionGuesses: [],
        }));
        void (isDailyPlayType(playType)
          ? resetClassicStats("digivolutionpath").then(() => {
              notifyStatsUpdated();
            })
          : Promise.resolve());
      }
      closeModal();
    },
    [mode, playType, updateSession, closeModal],
  );

  const submitTarget = useCallback(
    (name?: string) => {
      const digimon = findDigimonByName(name ?? query);
      if (!digimon) {
        setError(t.game.errorPickFromList);
        return;
      }
      setError(null);
      applyTarget(digimon);
    },
    [query, applyTarget, t],
  );

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    setHighlightIndex(-1);
  }, [query]);

  const updateDropdownRect = useCallback(() => {
    const anchor = containerRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    setDropdownRect({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  useEffect(() => {
    if (!showDropdown) {
      setDropdownRect(null);
      return;
    }

    updateDropdownRect();

    window.addEventListener("resize", updateDropdownRect);
    window.addEventListener("scroll", updateDropdownRect, true);

    return () => {
      window.removeEventListener("resize", updateDropdownRect);
      window.removeEventListener("scroll", updateDropdownRect, true);
    };
  }, [showDropdown, updateDropdownRect, query, error]);

  useEffect(() => {
    if (!showDropdown) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }

      setListOpen(false);
      setHighlightIndex(-1);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [showDropdown]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (showDropdown && highlightIndex >= 0 && suggestions[highlightIndex]) {
        applyTarget(suggestions[highlightIndex]);
        return;
      }
      submitTarget();
      return;
    }

    if (!showDropdown) {
      if (e.key === "ArrowDown" && suggestions.length > 0) {
        setListOpen(true);
        setHighlightIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => (i < suggestions.length - 1 ? i + 1 : i));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => (i > 0 ? i - 1 : -1));
    } else if (e.key === "Escape") {
      setListOpen(false);
      setHighlightIndex(-1);
    }
  };

  if (!DEV_OPTIONS_ENABLED) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={devButtonClass}
      >
        {t.dev.setTarget}
      </button>

      <GameModal
        open={open}
        onClose={closeModal}
        title={t.dev.setTargetTitle}
      >
        <p className="text-white/70">
          {mode === "classic" ? t.dev.classicHint : t.dev.digipathHint}
        </p>

        <div ref={containerRef} className="relative mt-4">
          <form
            className="flex items-stretch gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              submitTarget();
            }}
          >
            <label htmlFor={`set-target-digimon-${mode}`} className="sr-only">
              {t.dev.digimonNameLabel}
            </label>
            <input
              ref={inputRef}
              id={`set-target-digimon-${mode}`}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setListOpen(true);
                setError(null);
              }}
              onFocus={() => setListOpen(true)}
              onKeyDown={onKeyDown}
              placeholder={t.dev.typeDigimonPlaceholder}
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
              className="min-w-0 flex-1 border-2 border-foreground/25 bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-foreground/50 focus-visible:border-[#2c72b6] focus-visible:ring-2 focus-visible:ring-[#2c72b6]/30"
            />
            <button
              type="submit"
              className="shrink-0 rounded bg-[#2c72b6] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#1a4a7a] transition hover:brightness-110 active:translate-y-px active:shadow-[0_2px_0_#1a4a7a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {t.dev.setButton}
            </button>
          </form>

          {error ? (
            <p className="mt-2 text-xs text-[#b83a3a]" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        {showDropdown && dropdownRect
          ? createPortal(
              <ul
                ref={dropdownRef}
                id={listboxId}
                role="listbox"
                style={{
                  position: "fixed",
                  top: dropdownRect.top,
                  left: dropdownRect.left,
                  width: dropdownRect.width,
                }}
                className="z-[60] max-h-48 overflow-y-auto border-2 border-[#2c72b6]/60 bg-[#1e1e1e] py-1 shadow-lg"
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
                        onClick={() => applyTarget(digimon)}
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
              </ul>,
              document.body,
            )
          : null}
      </GameModal>
    </>
  );
}
