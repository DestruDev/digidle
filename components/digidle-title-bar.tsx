"use client";

import Link from "next/link";
import { useState } from "react";
import { GameModal } from "@/components/game-modal";
import { useGameSettings } from "@/components/game-settings-provider";

const iconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-lg border-2 border-foreground/25 bg-foreground/5 text-foreground shadow-sm outline-none transition hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:w-10";

export function DigidleTitleBar() {
  const { settings, setSetting } = useGameSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  return (
    <>
      <div className="flex w-full max-w-sm items-center justify-center gap-2 sm:max-w-none sm:gap-4">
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
        <h1 className="m-0 shrink-0">
          <Link
            href="/"
            className="block font-[family-name:var(--font-logo)] text-4xl font-bold tracking-tight no-underline outline-none sm:text-5xl md:text-6xl focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            style={{
              color: "#ffcb05",
              textShadow: `
              4px 0 0 #2c72b6,
              -4px 0 0 #2c72b6,
              0 4px 0 #2c72b6,
              0 -4px 0 #2c72b6,
              3px 3px 0 #2c72b6,
              -3px 3px 0 #2c72b6,
              3px -3px 0 #2c72b6,
              -3px -3px 0 #2c72b6,
              0 0 0 3px #fff,
              0 6px 0 #1a4a7a
            `,
            }}
          >
            Digidle
          </Link>
        </h1>
        <button
          type="button"
          onClick={() => setLanguageOpen(true)}
          className={`${iconButtonClass} rounded text-lg leading-none`}
          aria-haspopup="dialog"
          aria-expanded={languageOpen}
          aria-label="Language"
        >
          🇺🇸
        </button>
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
              onChange={(e) =>
                setSetting("showGuessTarget", e.target.checked)
              }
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
          <p className="text-white/70">
            Dev options for testing Classic mode. Saved in this browser.
          </p>
        </div>
      </GameModal>

      <GameModal
        open={languageOpen}
        onClose={() => setLanguageOpen(false)}
        title="Pick your language"
      >
        <div className="space-y-4">
          <label className="sr-only" htmlFor="language-select">
            Language
          </label>
          <div className="relative">
            <select
              id="language-select"
              defaultValue="en"
              className="w-full appearance-none rounded border-2 border-white/30 bg-white py-2.5 pl-3 pr-10 text-base text-black outline-none focus-visible:ring-2 focus-visible:ring-[#6fb04a]"
            >
              <option value="en">🇺🇸 English</option>
            </select>
            <span
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-black/50"
              aria-hidden
            >
              ▼
            </span>
          </div>
          <p>
            Digimon names and clues are shown in the language you pick. More
            languages may be added later.
          </p>
          <p className="text-white/70">Right now only English is available.</p>
        </div>
      </GameModal>
    </>
  );
}
