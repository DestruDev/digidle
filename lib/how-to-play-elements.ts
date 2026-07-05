import type { DigimonElement } from "@/lib/digimon";
import { STAGE_ORDER } from "@/lib/classic-game";
import { digimonList, getTraitsWithoutType } from "@/lib/digimon";

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export const HOW_TO_PLAY_GENERATIONS = [...STAGE_ORDER];

export const HOW_TO_PLAY_ATTRIBUTES = uniqueSorted(
  digimonList.map((d) => d.attribute),
);

export const HOW_TO_PLAY_TYPES = uniqueSorted(digimonList.map((d) => d.type));

export const HOW_TO_PLAY_PERSONALITIES = uniqueSorted(
  digimonList.map((d) => d.personality),
);

export const HOW_TO_PLAY_TRAITS = uniqueSorted(
  digimonList.flatMap((d) => getTraitsWithoutType(d)),
);

export const HOW_TO_PLAY_COMBAT_ELEMENTS: DigimonElement[] = [
  "Dark",
  "Earth",
  "Electricity",
  "Fire",
  "Ice",
  "Light",
  "Null",
  "Plant",
  "Steel",
  "Water",
  "Wind",
];
