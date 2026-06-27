"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { GameInfoContent } from "@/components/game-info-content";
import { GameModal } from "@/components/game-modal";
import { useGameSettings } from "@/components/game-settings-provider";
import { isGameModePath } from "@/lib/game-modes";

const iconButtonClass =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-lg border-2 border-[#c9a86a]/80 bg-[#2b2b2b]/95 text-white shadow-lg backdrop-blur-sm outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:bg-[#383838] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] sm:h-10 sm:w-10";

const iconButtonHoverLabelClass =
  "pointer-events-none absolute left-[calc(100%+0.5rem)] top-1/2 z-20 -translate-y-1/2 whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 sm:text-xs";

function CornerIconButton({
  hoverLabel,
  ariaLabel,
  onClick,
  ariaExpanded,
  className = iconButtonClass,
  children,
}: {
  hoverLabel: string;
  ariaLabel: string;
  onClick: () => void;
  ariaExpanded: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="group relative">
      <span aria-hidden className={iconButtonHoverLabelClass}>
        {hoverLabel}
      </span>
      <button
        type="button"
        onClick={onClick}
        className={className}
        aria-haspopup="dialog"
        aria-expanded={ariaExpanded}
        aria-label={ariaLabel}
      >
        {children}
      </button>
    </div>
  );
}

const US_FLAG_SRC = "/images/other/united-states-flag-icon.png";
const SETTINGS_ICON_SRC = "/images/other/setting-line-icon.png";
const HOME_LOGO_SRC = "/images/other/DIGIGUESSER LOGO PRIME 2.png";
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
  const [dropdownRect, setDropdownRect] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const selected = LANGUAGES.find((l) => l.value === language) ?? LANGUAGES[0];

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
    if (!open) {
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
  }, [open, updateDropdownRect]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }

      setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <>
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
      </div>

      {open && dropdownRect && typeof document !== "undefined"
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
              className="z-[60] overflow-hidden rounded border-2 border-white/30 bg-white py-1 shadow-lg"
            >
              {LANGUAGES.map((lang) => (
                <li key={lang.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={language === lang.value}
                    onMouseDown={(e) => e.preventDefault()}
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
            </ul>,
            document.body,
          )
        : null}
    </>
  );
}

const LOGO_SIZE_HOME =
  "w-[min(100vw-4rem,18rem)] sm:w-[22rem] md:w-[26rem]";
const LOGO_SIZE_GAME =
  "w-[min(100vw-4rem,14rem)] sm:w-[17.5rem] md:w-[21rem]";

export function DigidleTitleBar() {
  const pathname = usePathname();
  const isGamePage = isGameModePath(pathname);
  const { settings, setSetting } = useGameSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <div className="fixed top-3 left-3 z-30 flex flex-col items-center gap-1.5 sm:top-4 sm:left-4">
        <CornerIconButton
          hoverLabel="Settings"
          ariaLabel="Settings"
          onClick={() => setSettingsOpen(true)}
          ariaExpanded={settingsOpen}
        >
          <Image
            src={SETTINGS_ICON_SRC}
            alt=""
            width={28}
            height={28}
            aria-hidden
            className="h-7 w-7 object-contain brightness-0 invert sm:h-8 sm:w-8"
          />
        </CornerIconButton>
        <CornerIconButton
          hoverLabel="Change Language"
          ariaLabel="Change language"
          onClick={() => setLanguageOpen(true)}
          ariaExpanded={languageOpen}
        >
          <Image
            src={US_FLAG_SRC}
            alt=""
            width={28}
            height={28}
            aria-hidden
            className="h-7 w-7 rounded object-cover"
          />
        </CornerIconButton>
        <CornerIconButton
          hoverLabel="About"
          ariaLabel="About the game"
          onClick={() => setInfoOpen(true)}
          ariaExpanded={infoOpen}
          className={`${iconButtonClass} font-serif text-lg font-bold italic`}
        >
          i
        </CornerIconButton>
      </div>

      <div className="-mt-10 flex w-full justify-center sm:-mt-11">
        <h1 className="m-0 shrink-0">
          <Link
            href="/"
            aria-label="Digiguessr — back to home"
            title="Back to home"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="relative inline-block cursor-pointer outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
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
              alt="Digiguessr"
              width={610}
              height={340}
              priority
              className={`relative h-auto ${isGamePage ? LOGO_SIZE_GAME : LOGO_SIZE_HOME}`}
              style={{ filter: HOME_LOGO_FILTER }}
            />
          </Link>
        </h1>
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
            <span>Color blind mode</span>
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

      <GameModal open={infoOpen} onClose={() => setInfoOpen(false)} title="About Digiguessr">
        <GameInfoContent />
      </GameModal>
    </>
  );
}
