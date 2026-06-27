"use client";

import Image from "next/image";
import { GuessDigimonHelp } from "@/components/guess-digimon-help";
import { HomeModeCard } from "@/components/home-mode-card";
import { useTranslations } from "@/components/game-settings-provider";

const DNA_TAB_ICON_SRC = "/images/other/dna-black-icon.png";

export function HomePageContent() {
  const t = useTranslations();

  return (
    <>
      <GuessDigimonHelp />

      <nav
        className="mt-8 flex w-full flex-col gap-4 sm:mt-10 sm:gap-5"
        aria-label={t.nav.gameModes}
      >
        <HomeModeCard
          href="/classic"
          title={t.home.classicTitle}
          subtitle={t.home.classicSubtitle}
          icon={
            <span className="text-6xl font-bold leading-none text-white sm:text-7xl">
              ?
            </span>
          }
        />

        <HomeModeCard
          href="/digivolutionpath"
          title={t.home.digipathTitle}
          subtitle={t.home.digipathSubtitle}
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
