import digimonData from "@/data/digimon.json";

export type DigimonElement =
  | "Fire"
  | "Water"
  | "Ice"
  | "Wind"
  | "Earth"
  | "Plant"
  | "Light"
  | "Dark"
  | "Electricity"
  | "Steel"
  | "Null";

export type DigimonSkill = {
  name: string;
  description: string;
  spCost: number;
  accuracy: string;
  critRate: string;
  power: number;
  level?: number;
};

export type Digimon = {
  id: number;
  name: string;
  stage: string;
  attribute: string;
  elements: DigimonElement[];
  type: string;
  personality: string;
  image: string;
  traits?: string[];
  traitsWithoutType?: string[];
  description?: string;
  descriptionEs?: string;
  nameRedactedDescription?: string;
  nameRedactedDescriptionEs?: string;
  evolvesFrom?: string[];
  evolvesTo?: string[];
  specialSkills?: DigimonSkill[];
  attachmentSkills?: DigimonSkill[];
};

export function computeTraitsWithoutType(
  traits: string[] | undefined,
  type: string,
): string[] {
  return (traits ?? []).filter((trait) => trait !== type);
}

export function getTraitsWithoutType(digimon: Digimon): string[] {
  return (
    digimon.traitsWithoutType ??
    computeTraitsWithoutType(digimon.traits, digimon.type)
  );
}

export function formatTraitsWithoutType(digimon: Digimon): string {
  const traits = getTraitsWithoutType(digimon);
  return traits.length > 0 ? traits.join("\n") : "—";
}

export function traitsWithoutTypeMatch(
  guess: Digimon,
  answer: Digimon,
): boolean {
  const guessTraits = [...getTraitsWithoutType(guess)].sort();
  const answerTraits = [...getTraitsWithoutType(answer)].sort();
  if (guessTraits.length !== answerTraits.length) return false;
  return guessTraits.every((trait, index) => trait === answerTraits[index]);
}

export function hasPartialTraitsMatch(
  guess: Digimon,
  answer: Digimon,
): boolean {
  if (traitsWithoutTypeMatch(guess, answer)) return false;

  const guessTraits = new Set(getTraitsWithoutType(guess));
  return getTraitsWithoutType(answer).some((trait) => guessTraits.has(trait));
}

export const digimonList = digimonData as Digimon[];

export function filterDigimonByQuery(
  query: string,
  excludeIds: ReadonlySet<number> = new Set(),
): Digimon[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return digimonList
    .filter(
      (d) => !excludeIds.has(d.id) && d.name.toLowerCase().includes(q),
    )
    .sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aStarts = aName.startsWith(q);
      const bStarts = bName.startsWith(q);
      if (aStarts !== bStarts) return aStarts ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
}
