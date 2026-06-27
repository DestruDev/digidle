"use client";

import { useTranslations } from "@/components/game-settings-provider";

export function GameInfoContent() {
  const t = useTranslations();

  return (
    <div className="space-y-4">
      <p>{t.aboutModal.intro}</p>
      <p className="text-white/70">
        <span className="font-bold text-white">Digiguessr</span> {t.aboutModal.disclaimer}
      </p>
      <p className="text-white/70">
        {t.aboutModal.backgroundCredit}{" "}
        <a
          href="https://wall.alphacoders.com/big.php?i=487460"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ffcb05] underline underline-offset-2 hover:text-white"
        >
          Digimon Epic Clash 4K Ultra HD Wallpaper
        </a>{" "}
        by jhim.
      </p>
      <p className="text-white/70">
        {t.aboutModal.dataCredit}{" "}
        <a
          href="https://www.grindosaur.com/en/games/digimon-story-time-stranger"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ffcb05] underline underline-offset-2 hover:text-white"
        >
          Grindosaur — Digimon Story Time Stranger Wiki
        </a>
        .
      </p>
      <p className="text-white/70">
        {t.aboutModal.madeBy}{" "}
        <span className="font-bold text-white">Destru</span>.
      </p>
    </div>
  );
}
