"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { GameInfoContent } from "@/components/game-info-content";
import { HowToPlayContent } from "@/components/how-to-play-content";
import { GameModal } from "@/components/game-modal";
import { useGameSettings } from "@/components/game-settings-provider";

const iconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-lg border-2 border-[#c9a86a]/80 bg-[#2b2b2b]/95 text-white shadow-lg backdrop-blur-sm outline-none transition hover:bg-[#383838] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:w-10";

const US_FLAG_SRC = "/images/other/united-states-flag-icon.png";
const HOME_LOGO_SRC = "/images/other/digiguesser logo.png";
const HOME_LOGO_FILTER =
  "drop-shadow(0 0 8px rgba(0,0,0,0.8)) drop-shadow(0 0 6px rgba(180,140,0,0.9))";

const LANGUAGES = [
  { value: "en", label: "English", flagSrc: US_FLAG_SRC },
] as const;

function LanguageOptionRow({ label, flagSrc }: { label: string; flagSrc: string }) {
  return (
    <>
      <Image
        src={flagSrc}
        alt=""
        width={20}
        height={20}
        aria-hidden
        className="h-5 w-5 shrink-0 rounded-sm object-cover"
      />
      <span>{label}</span>
    </>
  );
}

function LanguageSelect() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]["value"]>(
    "en",
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selected = LANGUAGES.find((l) => l.value === language) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id="language-select"
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex w-full items-center gap-2 rounded border-2 border-white/30 bg-white py-2.5 pl-3 pr-10 text-left text-base text-black outline-none focus-visible:ring-2 focus-visible:ring-[#6fb04a]"
      >
        <LanguageOptionRow label={selected.label} flagSrc={selected.flagSrc} />
      </button>
      <span
        className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/50 transition-transform ${
          open ? "rotate-180" : ""
        }`}
        aria-hidden
      >
        ▼
      </span>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute top-full z-10 mt-1 w-full overflow-hidden rounded border-2 border-white/30 bg-white py-1 shadow-lg"
        >
          {LANGUAGES.map((lang) => (
            <li key={lang.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={language === lang.value}
                onClick={() => {
                  setLanguage(lang.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-base text-black transition hover:bg-black/5 ${
                  language === lang.value ? "bg-black/5" : ""
                }`}
              >
                <LanguageOptionRow label={lang.label} flagSrc={lang.flagSrc} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function DigidleTitleBar() {
  const pathname = usePathname();
  const { settings, setSetting } = useGameSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);

  return (
    <>
      <div className="fixed top-3 left-3 z-30 flex flex-col items-center gap-1.5 sm:top-4 sm:left-4">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className={iconButtonClass}
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
          aria-label="Settings"
        >
          ⚙
        </button>
        <button
          type="button"
          onClick={() => setLanguageOpen(true)}
          className={iconButtonClass}
          aria-haspopup="dialog"
          aria-expanded={languageOpen}
          aria-label="Language"
        >
          <Image
            src={US_FLAG_SRC}
            alt="United States"
            width={28}
            height={28}
            className="h-7 w-7 rounded object-cover"
          />
        </button>
        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          className={`${iconButtonClass} font-serif text-lg font-bold italic`}
          aria-haspopup="dialog"
          aria-expanded={infoOpen}
          aria-label="About the game"
        >
          i
        </button>
      </div>

      <div className="flex w-full justify-center">
        <div className="relative">
          <button
            type="button"
            onClick={() => setHowToPlayOpen(true)}
            className={`${iconButtonClass} absolute top-1/2 right-full mr-1.5 -translate-y-1/2 sm:mr-2`}
            aria-haspopup="dialog"
            aria-expanded={howToPlayOpen}
            aria-label="How to play"
          >
            ?
          </button>
          <h1 className="m-0 shrink-0">
            <Link
              href="/"
              aria-label="Digiguesser — back to home"
              title="Back to home"
              onClick={(e) => {
                if (pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="relative inline-block cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[130%] w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-[50%]"
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.28) 42%, transparent 72%)",
                }}
              />
              <Image
                src={HOME_LOGO_SRC}
                alt="Digiguesser"
                width={665}
                height={310}
                priority
                className="relative h-auto w-[min(100vw-4rem,18rem)] sm:w-[22rem] md:w-[26rem]"
                style={{ filter: HOME_LOGO_FILTER }}
              />
            </Link>
          </h1>
        </div>
      </div>

      <GameModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Settings"
      >
        <div className="space-y-4">
          <label className="flex items-center justify-between gap-4">
            <span>Show guess target</span>
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#6fb04a]"
              checked={settings.showGuessTarget}
              onChange={(e) => setSetting("showGuessTarget", e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>Show random Digimon button</span>
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#6fb04a]"
              checked={settings.showRandomButton}
              onChange={(e) =>
                setSetting("showRandomButton", e.target.checked)
              }
            />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>Show set target button</span>
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#6fb04a]"
              checked={settings.showSetTargetButton}
              onChange={(e) =>
                setSetting("showSetTargetButton", e.target.checked)
              }
            />
          </label>
          <label className="flex items-center justify-between gap-4">
            <span>Color blind mode (Classic)</span>
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#6fb04a]"
              checked={settings.colorBlindMode}
              onChange={(e) => setSetting("colorBlindMode", e.target.checked)}
            />
          </label>
          <p className="text-white/70">
            Dev options for testing Classic mode. Saved in this browser.
          </p>
        </div>
      </GameModal>

      <GameModal
        open={languageOpen}
        onClose={() => setLanguageOpen(false)}
        title="Please select a language"
      >
        <div className="space-y-4">
          <p className="text-white/70">
            Your chosen language updates menus, buttons, and other on-screen
            text.
          </p>
          <label className="sr-only" htmlFor="language-select">
            Language
          </label>
          <LanguageSelect />
        </div>
      </GameModal>

      <GameModal open={infoOpen} onClose={() => setInfoOpen(false)} title="About Digidle">
        <GameInfoContent />
      </GameModal>

      <GameModal
        open={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
        title="How to play"
      >
        <HowToPlayContent />
      </GameModal>
    </>
  );
}

