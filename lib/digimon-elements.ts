import type { Digimon, DigimonElement } from "@/lib/digimon";
import type { ClassicFeedbackTone } from "@/lib/classic-feedback-colors";

export const NONE_ELEMENT_ICON_SRC = "/images/other/none.png";

export const ELEMENT_ICON_SRC: Record<DigimonElement, string> = {
  Fire: "/images/other/fire-icon.png",
  Water: "/images/other/water-icon.png",
  Ice: "/images/other/ice-icon.png",
  Wind: "/images/other/wind-icon.png",
  Earth: "/images/other/earth-icon.png",
  Plant: "/images/other/plant-icon.png",
  Light: "/images/other/light-icon.png",
  Dark: "/images/other/dark-icon.png",
  Electricity: "/images/other/electricity-icon.png",
  Steel: "/images/other/steel-icon.png",
  Null: "/images/other/null-icon.png",
};

export function getDigimonElements(digimon: Digimon): DigimonElement[] {
  return digimon.elements ?? [];
}

export function elementsMatch(guess: Digimon, answer: Digimon): boolean {
  const guessElements = getDigimonElements(guess);
  const answerElements = getDigimonElements(answer);

  if (guessElements.length !== answerElements.length) return false;

  const sortedGuess = [...guessElements].sort();
  const sortedAnswer = [...answerElements].sort();

  return sortedGuess.every(
    (element, index) => element === sortedAnswer[index],
  );
}

export function hasPartialElementsMatch(
  guess: Digimon,
  answer: Digimon,
): boolean {
  if (elementsMatch(guess, answer)) return false;

  const guessElements = new Set(getDigimonElements(guess));
  return getDigimonElements(answer).some((element) =>
    guessElements.has(element),
  );
}

export function elementsFeedbackTone(
  guess: Digimon,
  answer: Digimon,
): ClassicFeedbackTone {
  if (elementsMatch(guess, answer)) return "match";
  if (hasPartialElementsMatch(guess, answer)) return "duplicate";
  return "miss";
}
