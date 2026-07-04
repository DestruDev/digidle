const fs = require("fs/promises");
const path = require("path");

const DIGIMON_JSON = path.join(__dirname, "../data/digimon.json");

const ELEMENT_ORDER = [
  "Fire",
  "Water",
  "Ice",
  "Wind",
  "Earth",
  "Plant",
  "Light",
  "Dark",
  "Electricity",
  "Steel",
  "Null",
];

const ELEMENT_PATTERN = /Performs ([A-Za-z]+) (?:magic|physical) attack/g;

function sortElements(elements) {
  return [...elements].sort(
    (a, b) => ELEMENT_ORDER.indexOf(a) - ELEMENT_ORDER.indexOf(b),
  );
}

function extractElementsFromSpecialSkills(specialSkills) {
  const found = new Set();

  for (const skill of specialSkills ?? []) {
    const text = skill.description ?? "";
    ELEMENT_PATTERN.lastIndex = 0;

    let match = ELEMENT_PATTERN.exec(text);
    while (match) {
      found.add(match[1]);
      match = ELEMENT_PATTERN.exec(text);
    }
  }

  return sortElements([...found]);
}

function insertElementsAfterAttribute(entry, elements) {
  const next = {};

  for (const [key, value] of Object.entries(entry)) {
    if (key === "elements") continue;
    next[key] = value;
    if (key === "attribute") {
      next.elements = elements;
    }
  }

  if (!Object.prototype.hasOwnProperty.call(next, "elements")) {
    next.elements = elements;
  }

  return next;
}

async function main() {
  const raw = await fs.readFile(DIGIMON_JSON, "utf8");
  const digimon = JSON.parse(raw);

  let emptyCount = 0;
  let multiCount = 0;

  const updated = digimon.map((entry) => {
    const elements = extractElementsFromSpecialSkills(entry.specialSkills);
    if (elements.length === 0) emptyCount += 1;
    if (elements.length > 1) multiCount += 1;
    return insertElementsAfterAttribute(entry, elements);
  });

  await fs.writeFile(DIGIMON_JSON, `${JSON.stringify(updated, null, 2)}\n`);

  console.log(`Updated ${updated.length} Digimon with elements.`);
  console.log(`${multiCount} have multiple elements.`);
  console.log(`${emptyCount} have no element attacks in special skills.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
