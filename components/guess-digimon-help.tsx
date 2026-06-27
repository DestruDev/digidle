"use client";

import { useTranslations } from "@/components/game-settings-provider";

export function GuessDigimonHelp() {
  const t = useTranslations();

  return (
    <p className="mt-4 text-center text-base font-semibold leading-relaxed text-white sm:text-lg">
      {t.home.tagline}
    </p>
  );
}
