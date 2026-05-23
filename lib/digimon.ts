import digimonData from "@/data/digimon.json";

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
  type: string;
  personality: string;
  image: string;
  traits?: string[];
  description?: string;
  evolvesFrom?: string[];
  evolvesTo?: string[];
  specialSkills?: DigimonSkill[];
  attachmentSkills?: DigimonSkill[];
};

export const digimonList = digimonData as Digimon[];

export function filterDigimonByPrefix(
  query: string,
  limit = 8,
  excludeIds: ReadonlySet<number> = new Set(),
): Digimon[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return digimonList
    .filter(
      (d) =>
        !excludeIds.has(d.id) && d.name.toLowerCase().startsWith(q),
    )
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, limit);
}
