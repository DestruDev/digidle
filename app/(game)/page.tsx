import Link from "next/link";
import { GuessDigimonHelp } from "@/components/guess-digimon-help";

export default function Home() {
  return (
    <>
      <GuessDigimonHelp />

      <nav
        className="mt-10 flex w-full flex-col gap-4 sm:mt-12"
        aria-label="Game modes"
      >
        <Link
          href="/classic"
          className="group block rounded-2xl border-4 border-[#2d5016] bg-[#f7f2dc] p-4 text-[#1a1a1a] shadow-[0_6px_0_#1a3d0a,0_8px_16px_rgba(0,0,0,0.15)] outline-none ring-offset-2 ring-offset-background transition hover:brightness-[0.98] focus-visible:ring-2 focus-visible:ring-[#2c72b6]"
        >
          <div className="text-center text-lg tracking-widest text-black sm:text-xl">
            CLASSIC
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-full border-2 border-[#1a3d0a] bg-gradient-to-b from-[#b8e888] to-[#6fb04a] px-3 py-2.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.35)]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-[#1e5a8c] bg-[#87ceeb] text-lg font-bold text-[#1a4a7a] shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)]">
              ?
            </span>
            <span className="text-left text-[10px] leading-snug text-black sm:text-[11px]">
              Get clues on every try
            </span>
          </div>
        </Link>

        <Link
          href="/silhouette"
          className="group block rounded-2xl border-4 border-[#2d5016] bg-[#f7f2dc] p-4 text-[#1a1a1a] shadow-[0_6px_0_#1a3d0a,0_8px_16px_rgba(0,0,0,0.15)] outline-none ring-offset-2 ring-offset-background transition hover:brightness-[0.98] focus-visible:ring-2 focus-visible:ring-[#2c72b6]"
        >
          <div className="text-center text-lg tracking-widest text-black sm:text-xl">
            SILHOUETTE
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-full border-2 border-[#1a3d0a] bg-gradient-to-b from-[#b8e888] to-[#6fb04a] px-3 py-2.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.35)]">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border-2 border-[#333] bg-[#5a5a5a] shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]">
              <span className="absolute h-7 w-6 rounded-[40%] bg-black" />
              <span className="absolute -bottom-1 h-3 w-8 rounded-t-full bg-black" />
            </span>
            <span className="text-left text-[10px] leading-snug text-black sm:text-[11px]">
              Guess the shadow
            </span>
          </div>
        </Link>

        <Link
          href="/digievopath"
          className="group block rounded-2xl border-4 border-[#2d5016] bg-[#f7f2dc] p-4 text-[#1a1a1a] shadow-[0_6px_0_#1a3d0a,0_8px_16px_rgba(0,0,0,0.15)] outline-none ring-offset-2 ring-offset-background transition hover:brightness-[0.98] focus-visible:ring-2 focus-visible:ring-[#2c72b6]"
        >
          <div className="text-center text-lg tracking-widest text-black sm:text-xl">
            DIGIEVOPATH
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-full border-2 border-[#1a3d0a] bg-gradient-to-b from-[#b8e888] to-[#6fb04a] px-3 py-2.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.35)]">
            <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border-2 border-[#7a3db8] bg-[#d4b8f0] py-1 shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)]">
              <span className="h-2 w-2 rounded-full bg-[#5a2d8a]" />
              <span className="h-2.5 w-3 rounded-sm bg-[#5a2d8a]" />
              <span className="h-3 w-4 rounded-sm bg-[#5a2d8a]" />
            </span>
            <span className="text-left text-[10px] leading-snug text-black sm:text-[11px]">
              Trace the evolution line
            </span>
          </div>
        </Link>
      </nav>
    </>
  );
}
