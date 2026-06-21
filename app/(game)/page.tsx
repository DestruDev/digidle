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
          subtitle="Narrow it down with trait hints"
          icon={
            <span className="text-6xl font-bold leading-none text-white sm:text-7xl">
              ?
            </span>
          }
        />

        <HomeModeCard
          href="/digivolutionpath"
          title="Digivolution Path"
          subtitle="Find the hidden Digimon in the tree"
          icon={
            <Image
              src={DNA_TAB_ICON_SRC}
              alt=""
              width={68}
              height={68}
              aria-hidden
              className="h-16 w-16 object-contain brightness-0 invert sm:h-[4.25rem] sm:w-[4.25rem]"
            />
          }
        />
      </nav>
    </>
  );
}
