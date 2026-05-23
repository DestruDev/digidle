"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GAME_MODES, isGameModePath } from "@/lib/game-modes";

function ClassicTabIcon() {
  return (
    <span className="text-xl font-bold leading-none" aria-hidden>
      ?
    </span>
  );
}

function SilhouetteTabIcon() {
  return (
    <span
      className="relative flex h-6 w-6 items-center justify-center"
      aria-hidden
    >
      <span className="absolute h-4 w-3 rounded-[40%] bg-current" />
      <span className="absolute -bottom-0.5 h-2 w-5 rounded-t-full bg-current" />
    </span>
  );
}

function DigievopathTabIcon() {
  return (
    <span
      className="flex flex-col items-center justify-center gap-0.5"
      aria-hidden
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span className="h-2 w-2.5 rounded-sm bg-current" />
      <span className="h-2.5 w-3.5 rounded-sm bg-current" />
    </span>
  );
}

const TAB_ICONS = {
  classic: ClassicTabIcon,
  silhouette: SilhouetteTabIcon,
  digievopath: DigievopathTabIcon,
} as const;

export function GameModeTabs() {
  const pathname = usePathname();

  if (!isGameModePath(pathname)) {
    return null;
  }

  return (
    <nav
      className="mt-5 w-full sm:mt-6"
      aria-label="Game mode"
    >
      <div className="relative mx-auto flex max-w-md items-center justify-between px-2">
        <div
          className="pointer-events-none absolute top-1/2 right-6 left-6 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-cyan-400/90 to-transparent shadow-[0_0_10px_rgba(34,211,238,0.75)]"
          aria-hidden
        />

        {GAME_MODES.map((mode) => {
          const isActive = pathname === mode.href;
          const Icon = TAB_ICONS[mode.id];

          return (
            <Link
              key={mode.id}
              href={mode.href}
              aria-label={mode.label}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 bg-[#141414] transition outline-none sm:h-14 sm:w-14 ${
                isActive
                  ? "border-[#ffcb05] text-[#ffcb05] shadow-[0_0_14px_rgba(255,203,5,0.55)]"
                  : "border-white/35 text-white/55 hover:border-white/55 hover:text-white/80 focus-visible:ring-2 focus-visible:ring-cyan-400/80"
              }`}
            >
              <Icon />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
