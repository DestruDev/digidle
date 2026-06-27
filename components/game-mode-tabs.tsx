"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GAME_MODES, isGameModePath } from "@/lib/game-modes";
import { useTranslations } from "@/components/game-settings-provider";

const DNA_TAB_ICON_SRC = "/images/other/dna-black-icon.png";

function ClassicTabIcon({ active }: { active: boolean }) {
  return (
    <span
      className={`text-xl font-bold leading-none ${
        active ? "text-white" : "text-white/55"
      }`}
      aria-hidden
    >
      ?
    </span>
  );
}

function DigivolutionPathTabIcon({ active }: { active: boolean }) {
  return (
    <Image
      src={DNA_TAB_ICON_SRC}
      alt=""
      width={28}
      height={28}
      aria-hidden
      className={`h-7 w-7 object-contain brightness-0 invert ${
        active ? "opacity-100" : "opacity-55"
      }`}
    />
  );
}

const TAB_HOVER_LABELS = {
  classic: "classic",
  digivolutionpath: "digipath",
} as const;

export function GameModeTabs() {
  const pathname = usePathname();
  const t = useTranslations();

  if (!isGameModePath(pathname)) {
    return null;
  }

  return (
    <nav
      className="mt-5 w-full sm:mt-6"
      aria-label={t.nav.gameMode}
    >
      <div className="mx-auto flex max-w-md items-center justify-center gap-3 px-2 sm:gap-4">
        {GAME_MODES.map((mode) => {
          const isActive = pathname === mode.href;

          return (
            <div key={mode.id} className="group relative">
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-[#c9a86a]/60 bg-[#2b2b2b]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 sm:text-xs"
              >
                {t.tabs[TAB_HOVER_LABELS[mode.id]]}
              </span>
              <Link
                href={mode.href}
                aria-label={
                  mode.id === "classic" ? t.home.classicTitle : t.home.digipathTitle
                }
                aria-current={isActive ? "page" : undefined}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 bg-[#141414] outline-none transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] active:scale-[1.03] sm:h-14 sm:w-14 ${
                  isActive
                    ? "border-[#ffcb05] text-[#ffcb05] shadow-[0_0_14px_rgba(255,203,5,0.55)]"
                    : "border-white/35 text-white/55 hover:border-white/55 hover:text-white/80 focus-visible:ring-2 focus-visible:ring-cyan-400/80"
                }`}
              >
                {mode.id === "classic" ? (
                  <ClassicTabIcon active={isActive} />
                ) : (
                  <DigivolutionPathTabIcon active={isActive} />
                )}
              </Link>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
