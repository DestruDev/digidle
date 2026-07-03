import type { Digimon } from "@/lib/digimon";
import { getDigimonRedactedDescription } from "@/lib/digimon-localized";
import type { AppLocale } from "@/lib/i18n";

export const DIGIVOLUTION_PATH_SILHOUETTE_UNLOCK_AT = 6;
export const DIGIVOLUTION_PATH_DESCRIPTION_UNLOCK_AT = 10;
export const DIGIVOLUTION_PATH_FIRST_LETTER_UNLOCK_AT = 15;

export const DIGIVOLUTION_PATH_CLUES = [
  {
    id: "silhouette",
    label: "Silhouette Hint",
    unlockAt: DIGIVOLUTION_PATH_SILHOUETTE_UNLOCK_AT,
    iconSrc: "/images/other/male-icon.png",
  },
  {
    id: "description",
    label: "Description Hint",
    unlockAt: DIGIVOLUTION_PATH_DESCRIPTION_UNLOCK_AT,
    iconSrc: "/images/other/file-line-icon.png",
  },
  {
    id: "first-letter",
    label: "First Letter Hint",
    unlockAt: DIGIVOLUTION_PATH_FIRST_LETTER_UNLOCK_AT,
    icon: "A",
  },
] as const;

export type DigivolutionPathClueId =
  (typeof DIGIVOLUTION_PATH_CLUES)[number]["id"];

export function isDigivolutionPathClueUnlocked(
  guessCount: number,
  unlockAt: number,
): boolean {
  return guessCount >= unlockAt;
}

export function triesUntilDigivolutionPathClueUnlock(
  guessCount: number,
  unlockAt: number,
): number {
  return Math.max(0, unlockAt - guessCount);
}

export function isDigivolutionPathSilhouetteUnlocked(
  guessCount: number,
): boolean {
  return isDigivolutionPathClueUnlocked(
    guessCount,
    DIGIVOLUTION_PATH_SILHOUETTE_UNLOCK_AT,
  );
}

export function getDigivolutionPathFirstLetter(answer: {
  name: string;
}): string {
  const letter = answer.name.trim().charAt(0);
  return letter ? letter.toUpperCase() : "?";
}

export function getDigivolutionPathClueContent(
  answer: Digimon,
  clueId: Extract<DigivolutionPathClueId, "description" | "first-letter">,
  locale: AppLocale = "en",
): string {
  switch (clueId) {
    case "description":
      return getDigimonRedactedDescription(answer, locale);
    case "first-letter":
      return getDigivolutionPathFirstLetter(answer);
  }
}
