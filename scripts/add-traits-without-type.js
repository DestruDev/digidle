const fs = require("fs/promises");
const path = require("path");

const DIGIMON_JSON = path.join(__dirname, "../data/digimon.json");

function computeTraitsWithoutType(traits, type) {
  return (traits ?? []).filter((trait) => trait !== type);
}

async function main() {
  const raw = await fs.readFile(DIGIMON_JSON, "utf8");
  const digimon = JSON.parse(raw);

  let removedTypeTrait = 0;
  for (const entry of digimon) {
    const traitsWithoutType = computeTraitsWithoutType(
      entry.traits,
      entry.type,
    );
    if ((entry.traits ?? []).includes(entry.type)) {
      removedTypeTrait += 1;
    }
    entry.traitsWithoutType = traitsWithoutType;
  }

  await fs.writeFile(DIGIMON_JSON, `${JSON.stringify(digimon, null, 2)}\n`);

  console.log(
    `Updated ${digimon.length} Digimon (${removedTypeTrait} had type removed from traits).`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
