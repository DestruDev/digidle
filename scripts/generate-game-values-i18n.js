const fs = require("fs/promises");
const path = require("path");

/** English → Spanish display labels for Classic feedback fields. */
const GAME_VALUES_ES = {
  // Generations
  "In-Training I": "Entrenamiento I",
  "In-Training II": "Entrenamiento II",
  Rookie: "Rookie",
  Champion: "Campeón",
  Armor: "Armadura",
  Hybrid: "Híbrido",
  Ultimate: "Definitivo",
  Mega: "Mega",
  "Mega +": "Mega +",

  // Attributes
  Vaccine: "Vacuna",
  Data: "Datos",
  Virus: "Virus",
  Free: "Libre",
  Variable: "Variable",
  Unknown: "Desconocido",
  "No Data": "Sin datos",

  // Personalities
  Brave: "Valiente",
  Compassionate: "Compasivo",
  Daring: "Audaz",
  Devoted: "Devoto",
  Enlightened: "Iluminado",
  Friendly: "Amigable",
  Opportunistic: "Oportunista",
  Overprotective: "Sobreprotector",
  Reckless: "Imprudente",
  Sly: "Astuto",
  Sociable: "Sociable",
  Strategic: "Estratégico",
  Tolerant: "Tolerante",
  Zealous: "Entusiasta",

  // Traits
  Ancient: "Antiguo",
  Antibody: "Anticuerpo",
  Aquatic: "Acuático",
  Beast: "Bestia",
  Bird: "Ave",
  Deity: "Deidad",
  Dinosaur: "Dinosaurio",
  Dragon: "Dragón",
  Evil: "Malvado",
  Fish: "Pez",
  Holy: "Sagrado",
  Humanoid: "Humanoide",
  Ice: "Hielo",
  Immortal: "Inmortal",
  Insectoid: "Insectoide",
  Knight: "Caballero",
  Large: "Grande",
  Machine: "Máquina",
  Magic: "Magia",
  Medium: "Mediano",
  Mineral: "Mineral",
  Mollusk: "Molusco",
  Mythical: "Mítico",
  "Olympos XII": "Olimpo XII",
  Pixie: "Pixie",
  "Royal Knight": "Caballero Real",
  "Seven Great Demon Lords": "Siete Grandes Señores Demoníacos",
  Small: "Pequeño",
  Spirit: "Espíritu",
  Steel: "Acero",
  Titan: "Titán",
  Vegetation: "Vegetación",
  Warrior: "Guerrero",
  Weapon: "Arma",

  // Types
  Abnormal: "Anómalo",
  Alien: "Alienígena",
  Amphibian: "Anfibio",
  "Ancient Beast": "Bestia antigua",
  "Ancient Bird": "Ave antigua",
  "Ancient Crustacean": "Crustáceo antiguo",
  "Ancient Dragon": "Dragón antiguo",
  "Ancient Dragon Man": "Hombre dragón antiguo",
  "Ancient Fish": "Pez antiguo",
  "Ancient Holy Knight": "Caballero sagrado antiguo",
  "Ancient Mutant": "Mutante antiguo",
  Android: "Androide",
  Angel: "Ángel",
  "Aquatic Beast Man": "Hombre bestia acuático",
  "Armored Dragon": "Dragón acorazado",
  "Baby Bird": "Ave bebé",
  "Beast Dragon": "Dragón bestia",
  "Beast Knight": "Caballero bestia",
  "Beast Man": "Hombre bestia",
  "Bird Man": "Hombre ave",
  Bulb: "Bulbo",
  "Carnivorous Vegetation": "Vegetación carnívora",
  Ceratopsian: "Ceratopsio",
  Cherub: "Querubín",
  Composite: "Compuesto",
  Crustacean: "Crustáceo",
  "Dark Angel": "Ángel oscuro",
  "Dark Beast": "Bestia oscura",
  "Dark Dragon": "Dragón oscuro",
  "Dark Knight": "Caballero oscuro",
  Demon: "Demonio",
  "Demon God": "Dios demonio",
  "Dragon Man": "Hombre dragón",
  "Dragon Warrior": "Guerrero dragón",
  "Earth Dragon": "Dragón de tierra",
  "Evil Dragon": "Dragón malvado",
  "Evil King": "Rey malvado",
  Fire: "Fuego",
  Galaxy: "Galaxia",
  Ghost: "Fantasma",
  "Giant Bird": "Ave gigante",
  "Great Angel": "Gran ángel",
  "High Angel": "Ángel superior",
  "Holy Beast": "Bestia sagrada",
  "Holy Bird": "Ave sagrada",
  "Holy Dragon": "Dragón sagrado",
  "Holy Knight": "Caballero sagrado",
  "Holy Sword": "Espada sagrada",
  "Ice-Snow": "Hielo-Nieve",
  Invader: "Invasor",
  Larva: "Larva",
  Lesser: "Menor",
  "Little Devil": "Pequeño demonio",
  "Machine Dragon": "Dragón máquina",
  "Magic Warrior": "Guerrero mágico",
  Mammal: "Mamífero",
  "Mini Dragon": "Mini dragón",
  Mutant: "Mutante",
  "Mysterious Beast": "Bestia misteriosa",
  "Mysterious Bird": "Ave misteriosa",
  "Mythical Beast": "Bestia mítica",
  "Mythical Dragon": "Dragón mítico",
  Ore: "Mena",
  Perfect: "Perfecto",
  Plesiosaur: "Plesiosaurio",
  Puppet: "Marioneta",
  "Rare Animal": "Animal raro",
  Reptile: "Reptil",
  "Sea Animal": "Animal marino",
  "Sea Beast": "Bestia marina",
  Seraph: "Serafín",
  "Shining Dragon": "Dragón brillante",
  "Sky Dragon": "Dragón celeste",
  Slime: "Limo",
  "Super Angel": "Súper ángel",
  Undead: "No muerto",
  Unidentified: "No identificado",
  Unique: "Único",
  Virtue: "Virtud",
  Wizard: "Mago",
};

async function main() {
  const digimon = require("../data/digimon.json");
  const used = new Set();

  for (const entry of digimon) {
    used.add(entry.stage);
    used.add(entry.attribute);
    used.add(entry.type);
    used.add(entry.personality);
    for (const trait of entry.traitsWithoutType ?? entry.traits ?? []) {
      used.add(trait);
    }
  }

  for (const stage of [
    "In-Training I",
    "In-Training II",
    "Rookie",
    "Champion",
    "Armor",
    "Hybrid",
    "Ultimate",
    "Mega",
    "Mega +",
  ]) {
    used.add(stage);
  }

  const missing = [...used].filter((value) => !GAME_VALUES_ES[value]).sort();
  if (missing.length > 0) {
    console.error("Missing Spanish translations for:", missing);
    process.exit(1);
  }

  const entries = Object.entries(GAME_VALUES_ES)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([en, es]) => `  ${JSON.stringify(en)}: ${JSON.stringify(es)},`)
    .join("\n");

  const contents = `import type { AppLocale } from "@/lib/i18n";

/** Canonical English trait id used for game logic and special layout. */
export const SEVEN_GREAT_DEMON_LORDS_TRAIT = "Seven Great Demon Lords";

const GAME_VALUES_ES: Record<string, string> = {
${entries}
};

export function translateGameValue(locale: AppLocale, value: string): string {
  if (locale === "en" || !value) return value;
  return GAME_VALUES_ES[value] ?? value;
}

export function translateGameValues(
  locale: AppLocale,
  values: readonly string[],
): string[] {
  return values.map((value) => translateGameValue(locale, value));
}

export function getSevenGreatDemonLordsSplit(
  locale: AppLocale,
): readonly [string, string] {
  if (locale === "es") {
    return ["Siete Grandes-", "Señores Demoníacos"];
  }
  return ["Seven Great-", "Demon Lords"];
}
`;

  const outPath = path.join(__dirname, "../lib/game-values-i18n.ts");
  await fs.writeFile(outPath, contents);
  console.log(`Wrote ${Object.keys(GAME_VALUES_ES).length} translations to ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
