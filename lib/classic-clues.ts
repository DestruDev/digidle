import type { Digimon } from "@/lib/digimon";



export const CLASSIC_CLUES = [

  {

    id: "signature-move",

    label: "Signature Move Hint",

    unlockAt: 6,

    iconSrc: "/images/other/bomb-blast-icon.png",

  },

  {

    id: "description",

    label: "Description Hint",

    unlockAt: 8,

    iconSrc: "/images/other/file-line-icon.png",

  },

  {

    id: "first-letter",

    label: "First Letter Hint",

    unlockAt: 15,

    icon: "A",

  },

] as const;



export type ClassicClueId = (typeof CLASSIC_CLUES)[number]["id"];



export function isClassicClueUnlocked(guessCount: number, unlockAt: number): boolean {

  return guessCount >= unlockAt;

}



export function getClassicClueContent(answer: Digimon, clueId: ClassicClueId): string {

  switch (clueId) {

    case "description":

      return (
        answer.nameRedactedDescription?.trim() ||
        "No description available."
      );

    case "signature-move": {

      const skill = answer.specialSkills?.[0];

      if (!skill) return "No signature move listed.";

      return skill.name;

    }

    case "first-letter": {

      const letter = answer.name.trim().charAt(0);

      return letter ? letter.toUpperCase() : "?";

    }

  }

}



export function triesUntilUnlock(guessCount: number, unlockAt: number): number {

  return Math.max(0, unlockAt - guessCount);

}


