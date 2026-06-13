import Image from "next/image";
import Link from "next/link";
import { GuessDigimonHelp } from "@/components/guess-digimon-help";

const DNA_TAB_ICON_SRC = "/images/other/dna-black-icon.png";

const modeCardClass =
  "group relative mx-auto flex w-[70%] max-w-[17.5rem] items-center gap-2.5 rounded-lg border-[3px] border-[#2d5016] bg-[#f7f2dc] p-1.5 text-[#1a1a1a] shadow-[0_4px_0_#1a3d0a,0_6px_12px_rgba(0,0,0,0.12)] outline-none ring-offset-2 ring-offset-background transition-transform duration-200 ease-out hover:z-10 hover:scale-[1.06] hover:shadow-[0_6px_0_#1a3d0a,0_10px_20px_rgba(0,0,0,0.2)] active:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#2c72b6]";

const modeRowClass =
  "flex min-h-[2.75rem] w-full items-center gap-2.5 rounded-md border-2 border-[#1a3d0a] bg-gradient-to-b from-[#b8e888] to-[#6fb04a] px-2.5 py-1.5 shadow-[inset_0_2px_0_rgba(255,255,255,0.35)]";

export default function Home() {
  return (
    <>
      <GuessDigimonHelp />

      <nav
        className="mt-8 flex w-full flex-col gap-2.5 sm:mt-10"
        aria-label="Game modes"
      >
        <Link href="/classic" className={modeCardClass}>
          <div className={modeRowClass}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#c9a227] bg-[#1a1a1a]/90 text-sm font-bold text-[#ffcb05] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]">
              ?
            </span>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs font-bold leading-tight tracking-wide text-black sm:text-[13px]">
                CLASSIC
              </p>
              <p className="mt-0.5 text-[9px] leading-snug text-black/85 sm:text-[10px]">
                Get clues on every try
              </p>
            </div>
          </div>
        </Link>

        <Link href="/digivolutionpath" className={modeCardClass}>
          <div className={modeRowClass}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#c9a227] bg-[#1a1a1a]/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)]">
              <Image
                src={DNA_TAB_ICON_SRC}
                alt=""
                width={24}
                height={24}
                aria-hidden
                className="h-5 w-5 object-contain brightness-0 invert"
              />
            </span>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-xs font-bold leading-tight tracking-wide text-black sm:text-[13px]">
                DIGIVOLUTION PATH
              </p>
              <p className="mt-0.5 text-[9px] leading-snug text-black/85 sm:text-[10px]">
                Trace the evolution line
              </p>
            </div>
          </div>
        </Link>
      </nav>
    </>
  );
}
