const fs = require("fs/promises");
const path = require("path");
const { translate } = require("@vitalets/google-translate-api");

const DIGIMON_JSON = path.join(__dirname, "../data/digimon.json");
const BATCH_SIZE = 8;
const LINGVA_BASES = [
  "https://lingva.ml",
  "https://translate.plausibility.cloud",
];
const LINGVA_DELAY_MS = 750;
const GOOGLE_DELAY_MS = 5000;
const MYMEMORY_DELAY_MS = 350;
const MAX_RETRIES = 8;
const SPLIT_TOKEN = "\n\n<<<DIGIDLE_SPLIT>>>\n\n";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SIGNATURE_MOVE_PHRASE_EN =
  /\bspecial moves?\b|\buses its move\b|\buses its special move\b/i;
const SIGNATURE_MOVE_PHRASE_ES =
  /\bmovimientos?\s+especiales?\b|\busa\s+su\s+movimiento\b/i;

function sentenceMentionsSignatureMove(sentence, skillNames, locale) {
  const phrase =
    locale === "es" ? SIGNATURE_MOVE_PHRASE_ES : SIGNATURE_MOVE_PHRASE_EN;
  if (phrase.test(sentence)) return true;
  return skillNames.some((name) => sentence.includes(name));
}

function removeSignatureMoveSentences(description, specialSkills, locale) {
  if (!description) return "";

  const skillNames = (specialSkills ?? [])
    .map((skill) => skill.name?.trim())
    .filter(Boolean);

  const sentences = description.split(/(?<=[.!?])\s+/).filter(Boolean);
  const kept = sentences.filter(
    (sentence) =>
      !sentenceMentionsSignatureMove(sentence, skillNames, locale),
  );

  return kept.join(" ").replace(/\s+/g, " ").trim();
}

function redactNameInDescription(description, name, locale) {
  if (!description) return "";

  const escaped = escapeRegExp(name);
  if (locale === "es") {
    let result = description.replace(
      new RegExp(`${escaped}'s`, "gi"),
      "de este Digimon",
    );
    result = result.replace(new RegExp(escaped, "gi"), "este Digimon");
    return result;
  }

  let result = description.replace(
    new RegExp(`${escaped}'s`, "gi"),
    "this Digimon's",
  );
  result = result.replace(new RegExp(escaped, "gi"), "this Digimon");
  return result;
}

function capitalizeDigimonWord(text) {
  if (!text) return "";
  return text.replace(/\bdigimon('s)?\b/gi, (_, possessive) =>
    `Digimon${possessive ?? ""}`,
  );
}

function capitalizeEsteDigimonAtSentenceStarts(text) {
  if (!text) return "";

  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) =>
      sentence.replace(/^este Digimon('s| de)?/i, (match) => {
        if (match.toLowerCase() === "este digimon de") return "Este Digimon de";
        if (match.toLowerCase() === "este digimon's") return "De este Digimon";
        return "Este Digimon";
      }),
    )
    .join(" ");
}

function buildNameRedactedDescriptionEs(entry) {
  const withoutMoves = removeSignatureMoveSentences(
    entry.descriptionEs ?? "",
    entry.specialSkills,
    "es",
  );
  const redacted = redactNameInDescription(withoutMoves, entry.name, "es");
  return capitalizeEsteDigimonAtSentenceStarts(capitalizeDigimonWord(redacted));
}

async function translateSentenceMyMemory(sentence, attempt = 0) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sentence)}&langpair=en|es`;
  const response = await fetch(url);
  const json = await response.json();

  if (json.responseStatus !== 200) {
    const quotaHit = /MYMEMORY WARNING|QUOTA|USAGE LIMIT/i.test(
      json.responseDetails ?? "",
    );
    if (quotaHit && attempt < MAX_RETRIES) {
      const waitMs = 60_000 * (attempt + 1);
      console.warn(`MyMemory quota hit — waiting ${waitMs}ms...`);
      await sleep(waitMs);
      return translateSentenceMyMemory(sentence, attempt + 1);
    }
    throw new Error(json.responseDetails ?? "MyMemory translation failed");
  }

  return json.responseData.translatedText.trim();
}

async function translateTextMyMemory(text) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const translated = [];

  for (const sentence of sentences) {
    translated.push(await translateSentenceMyMemory(sentence));
    await sleep(MYMEMORY_DELAY_MS);
  }

  return translated.join(" ");
}

async function translateBatchGoogle(texts, attempt = 0) {
  if (texts.length === 0) return [];

  const payload = texts.join(SPLIT_TOKEN);
  try {
    const result = await translate(payload, { from: "en", to: "es" });
    const parts = result.text.split("<<<DIGIDLE_SPLIT>>>").map((part) =>
      part.trim(),
    );
    if (parts.length !== texts.length) {
      throw new Error(
        `Batch split mismatch: expected ${texts.length}, got ${parts.length}`,
      );
    }
    return parts;
  } catch (error) {
    const message = error?.message ?? String(error);
    const rateLimited =
      message.includes("Too Many Requests") || message.includes("429");
    if (rateLimited && attempt < MAX_RETRIES) {
      const waitMs = GOOGLE_DELAY_MS * 2 ** (attempt + 1);
      console.warn(`Google rate limited — waiting ${waitMs}ms...`);
      await sleep(waitMs);
      return translateBatchGoogle(texts, attempt + 1);
    }
    throw error;
  }
}

const LINGVA_BLOCKED_REPLACEMENTS = [
  [/\bcurse\b/gi, "hex"],
  [/\bevil\b/gi, "malice"],
  [/\bplague\b/gi, "affliction"],
];

function softenForTranslation(text) {
  let result = text;
  for (const [pattern, replacement] of LINGVA_BLOCKED_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

async function translateSentenceLingva(sentence, attempt = 0, baseIndex = 0, softened = false) {
  const text = softened ? softenForTranslation(sentence) : sentence;
  const base = LINGVA_BASES[baseIndex % LINGVA_BASES.length];
  const url = `${base}/api/v1/en/es/${encodeURIComponent(text)}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      if (!softened && response.status === 404) {
        return translateSentenceLingva(sentence, attempt, 0, true);
      }
      if (baseIndex + 1 < LINGVA_BASES.length) {
        return translateSentenceLingva(sentence, attempt, baseIndex + 1, softened);
      }
      if (attempt < MAX_RETRIES) {
        const waitMs = LINGVA_DELAY_MS * 2 ** (attempt + 2);
        await sleep(waitMs);
        return translateSentenceLingva(sentence, attempt + 1, 0, softened);
      }
      throw new Error(`Lingva sentence failed (${response.status})`);
    }

    const json = await response.json();
    if (!json.translation?.trim()) {
      throw new Error("Lingva returned an empty sentence translation");
    }

    return json.translation.trim();
  } catch (error) {
    if (!softened && String(error.message).includes("404")) {
      return translateSentenceLingva(sentence, attempt, 0, true);
    }
    if (baseIndex + 1 < LINGVA_BASES.length) {
      return translateSentenceLingva(sentence, attempt, baseIndex + 1, softened);
    }
    throw error;
  }
}

async function translateTextLingva(text) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const translated = [];

  for (const sentence of sentences) {
    try {
      translated.push(await translateSentenceLingva(sentence));
    } catch (error) {
      console.warn(`Keeping English sentence (${error.message}): ${sentence.slice(0, 60)}...`);
      translated.push(sentence);
    }
    await sleep(LINGVA_DELAY_MS);
  }

  return translated.join(" ");
}

async function translateEntries(entries, provider) {
  if (provider === "google") {
    const texts = await translateBatchGoogle(entries.map((entry) => entry.description));
    for (let i = 0; i < entries.length; i += 1) {
      entries[i].descriptionEs = texts[i];
      entries[i].nameRedactedDescriptionEs = buildNameRedactedDescriptionEs(
        entries[i],
      );
    }
    return;
  }

  for (const entry of entries) {
    const translateFn =
      provider === "mymemory" ? translateTextMyMemory : translateTextLingva;
    entry.descriptionEs = await translateFn(entry.description);
    entry.nameRedactedDescriptionEs = buildNameRedactedDescriptionEs(entry);
    console.log(`Translated #${entry.id} ${entry.name}`);
    if (provider === "lingva") {
      await sleep(500);
    }
  }
}

async function saveDigimon(digimon) {
  await fs.writeFile(DIGIMON_JSON, `${JSON.stringify(digimon, null, 2)}\n`);
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const force = process.argv.includes("--force");
  const redactedOnly = process.argv.includes("--redacted-only");
  const providerArg = process.argv.find((arg) => arg.startsWith("--provider="));
  const provider = providerArg?.split("=")[1] ?? "lingva";

  const raw = await fs.readFile(DIGIMON_JSON, "utf8");
  const digimon = JSON.parse(raw);

  if (redactedOnly) {
    for (const entry of digimon) {
      entry.nameRedactedDescriptionEs = buildNameRedactedDescriptionEs(entry);
    }
    if (!dryRun) await saveDigimon(digimon);
    console.log(`Updated nameRedactedDescriptionEs for ${digimon.length} Digimon.`);
    return;
  }

  const pending = digimon.filter(
    (entry) =>
      (force || !entry.descriptionEs?.trim()) && entry.description?.trim(),
  );

  console.log(
    `Provider: ${provider}. ${pending.length} descriptions to translate.`,
  );

  let translated = 0;
  const failures = [];

  if (provider === "google") {
    for (let index = 0; index < pending.length; index += BATCH_SIZE) {
      const batchEntries = pending.slice(index, index + BATCH_SIZE);
      if (dryRun) {
        for (const entry of batchEntries) {
          console.log(`[dry-run] Would translate #${entry.id} ${entry.name}`);
        }
        translated += batchEntries.length;
        continue;
      }

      await translateEntries(batchEntries, provider);
      translated += batchEntries.length;
      await saveDigimon(digimon);
      console.log(`Checkpoint saved (${translated}/${pending.length}).`);
      await sleep(GOOGLE_DELAY_MS);
    }
  } else {
    for (const entry of pending) {
      if (dryRun) {
        console.log(`[dry-run] Would translate #${entry.id} ${entry.name}`);
        translated += 1;
        continue;
      }

      try {
        const translateFn =
          provider === "mymemory" ? translateTextMyMemory : translateTextLingva;
        entry.descriptionEs = await translateFn(entry.description);
        entry.nameRedactedDescriptionEs = buildNameRedactedDescriptionEs(entry);
        translated += 1;
        console.log(`Translated #${entry.id} ${entry.name}`);

        if (translated % 10 === 0) {
          await saveDigimon(digimon);
          console.log(`Checkpoint saved (${translated}/${pending.length}).`);
        }

        if (provider === "lingva") {
          await sleep(LINGVA_DELAY_MS);
        }
      } catch (error) {
        failures.push({ id: entry.id, name: entry.name, error: error.message });
        console.error(`Failed #${entry.id} ${entry.name}:`, error.message);
        if (translated > 0 && translated % 10 === 0) {
          await saveDigimon(digimon);
        }
      }
    }
  }

  for (const entry of digimon) {
    if (entry.descriptionEs?.trim()) {
      entry.nameRedactedDescriptionEs = buildNameRedactedDescriptionEs(entry);
    }
  }

  if (!dryRun) await saveDigimon(digimon);

  console.log(`Done. Translated ${translated} descriptions.`);
  if (failures.length > 0) {
    console.log(`Failed ${failures.length} entries. Re-run the script to retry.`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
