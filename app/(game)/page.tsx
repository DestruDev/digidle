import Image from "next/image";
import { GuessDigimonHelp } from "@/components/guess-digimon-help";
import { HomeModeCard } from "@/components/home-mode-card";

const DNA_TAB_ICON_SRC = "/images/other/dna-black-icon.png";

export default function Home() {
  return (
    <>
      <GuessDigimonHelp />

      <nav
        className="mt-8 flex w-full flex-col gap-4 sm:mt-10 sm:gap-5"
        aria-label="Game modes"
      >
        <HomeModeCard
          href="/classic"
          title="Classic"
          subtitle="Get clues on every try"
          icon={
            <span className="text-3xl font-bold text-white sm:text-4xl">
              ?
            </span>
          }
        />

        <HomeModeCard
          href="/digivolutionpath"
          title="Digivolution Path"
          subtitle="Trace the evolution line"
          icon={
            <Image
              src={DNA_TAB_ICON_SRC}
              alt=""
              width={48}
              height={48}
              aria-hidden
              className="h-10 w-10 object-contain brightness-0 invert sm:h-11 sm:w-11"
            />
          }
        />
      </nav>
    </>
  );
}
