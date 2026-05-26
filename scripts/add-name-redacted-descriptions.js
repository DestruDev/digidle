const fs = require("fs/promises");
const path = require("path");

const DIGIMON_JSON = path.join(__dirname, "../data/digimon.json");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SIGNATURE_MOVE_PHRASE =
  /\bspecial moves?\b|\buses its move\b|\buses its special move\b/i;

function sentenceMentionsSignatureMove(sentence, skillNames) {
  if (SIGNATURE_MOVE_PHRASE.test(sentence)) return true;
  return skillNames.some((name) => sentence.includes(name));
}

function removeSignatureMoveSentences(description, specialSkills) {
  if (!description) return "";

  const skillNames = (specialSkills ?? [])
    .map((skill) => skill.name?.trim())
    .filter(Boolean);

  const sentences = description.split(/(?<=[.!?])\s+/).filter(Boolean);
  const kept = sentences.filter(
    (sentence) => !sentenceMentionsSignatureMove(sentence, skillNames),
  );

  return kept.join(" ").replace(/\s+/g, " ").trim();
}

function redactNameInDescription(description, name) {
  if (!description) return "";

  const escaped = escapeRegExp(name);
  let result = description.replace(
    new RegExp(`${escaped}'s`, "gi"),
    "this Digimon's",
  );
  result = result.replace(new RegExp(escaped, "gi"), "this Digimon");
  return result;
}

/** Capitalize the word "digimon" (e.g. this Digimon, Machine Digimon). */
function capitalizeDigimonWord(text) {
  if (!text) return "";
  return text.replace(/\bdigimon('s)?\b/gi, (_, possessive) =>
    `Digimon${possessive ?? ""}`,
  );
}

/** Capitalize "this Digimon" only at the start of a sentence. */
function capitalizeThisDigimonAtSentenceStarts(text) {
  if (!text) return "";

  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) =>
      sentence.replace(/^this Digimon('s)?/i, (_, possessive) =>
        `This Digimon${possessive ?? ""}`,
      ),
    )
    .join(" ");
}

function buildNameRedactedDescription(entry) {
  const withoutMoves = removeSignatureMoveSentences(
    entry.description ?? "",
    entry.specialSkills,
  );
  return capitalizeThisDigimonAtSentenceStarts(
    capitalizeDigimonWord(redactNameInDescription(withoutMoves, entry.name)),
  );
}

async function main() {
  const raw = await fs.readFile(DIGIMON_JSON, "utf8");
  const digimon = JSON.parse(raw);

  let withMoveSentencesRemoved = 0;
  let emptyAfterRemoval = 0;

  for (const entry of digimon) {
    const withoutMoves = removeSignatureMoveSentences(
      entry.description ?? "",
      entry.specialSkills,
    );
    if (withoutMoves !== (entry.description ?? "").trim()) {
      withMoveSentencesRemoved += 1;
    }
    if (!withoutMoves) emptyAfterRemoval += 1;

    entry.nameRedactedDescription = buildNameRedactedDescription(entry);
  }

  await fs.writeFile(DIGIMON_JSON, `${JSON.stringify(digimon, null, 2)}\n`);

  console.log(
    `Updated ${digimon.length} Digimon (${withMoveSentencesRemoved} had signature-move sentences removed; ${emptyAfterRemoval} empty after removal).`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
