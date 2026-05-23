const fs = require("fs/promises");
const path = require("path");
const cheerio = require("cheerio");

const BASE_URL =
  "https://www.grindosaur.com/en/games/digimon-story-time-stranger/digimon";
const DIGIMON_JSON = path.join(__dirname, "../data/digimon.json");
const DELAY_MS = 200;
const USER_AGENT = "digidle/0.1 (local data enrichment)";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function slugFromImage(imagePath) {
  const file = path.basename(imagePath, ".png");
  return file;
}

function pageUrl(slug) {
  return `${BASE_URL}/${slug}`;
}

function stripText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function cleanDescription(text) {
  return stripText(text.replace(/\[[^\]]*\]/g, "").replace(/!\[[^\]]*\]\([^)]*\)/g, ""));
}

function parseTraits($) {
  const traits = [];
  let collecting = false;

  $("table tr").each((_, row) => {
    const cells = $(row)
      .find("th,td")
      .map((__, cell) => stripText($(cell).text()))
      .get();

    if (cells[0] === "Trait(s)") {
      collecting = true;
      if (cells[1]) traits.push(cells[1]);
      return;
    }

    if (!collecting) return;

    if (cells[0] === "Base Personality") {
      collecting = false;
      return;
    }

    if (cells.length === 1 && cells[0]) {
      traits.push(cells[0]);
    }
  });

  return traits;
}

function parseDescription($) {
  const heading = $('h2.section__heading, h2').filter((_, el) =>
    stripText($(el).text()).toLowerCase().includes("in-game description"),
  );
  if (heading.length === 0) return "";
  const paragraph = heading.first().next("p");
  return stripText(paragraph.text());
}

function parseEvolutionNames($, sectionTitle) {
  const heading = $('h2.section__heading, h2').filter((_, el) => {
    const text = stripText($(el).text()).toLowerCase();
    return text === sectionTitle.toLowerCase();
  });
  if (heading.length === 0) return [];

  const box = heading.first().nextAll(".box").first();
  const names = [];
  box.find('a[href*="/digimon/"]').each((_, link) => {
    const name = stripText($(link).text());
    if (name) names.push(name);
  });
  return [...new Set(names)];
}

function tableAfterHeading($, tag, headingText) {
  const heading = $(tag).filter((_, el) =>
    stripText($(el).text()).toLowerCase().includes(headingText.toLowerCase()),
  );
  if (heading.length === 0) return null;
  return heading.first().nextAll().find("table").first();
}

function parseSkillTable($, headingText, kind) {
  const table = tableAfterHeading($, "h3", headingText);
  if (!table || table.length === 0) return [];

  const rows = [];
  table.find("tbody tr").each((_, row) => {
    const cells = $(row)
      .find("td")
      .map((__, cell) => stripText($(cell).text()))
      .get();

    if (cells.length === 0) return;

    if (kind === "special") {
      rows.push({
        name: cells[1] ?? "",
        description: cleanDescription(cells[2] ?? ""),
        spCost: Number.parseInt(cells[3], 10) || 0,
        accuracy: cells[4] ?? "",
        critRate: cells[5] ?? "",
        power: Number.parseInt(cells[6], 10) || 0,
      });
    } else {
      rows.push({
        name: cells[1] ?? "",
        description: cleanDescription(cells[2] ?? ""),
        level: Number.parseInt(cells[3], 10) || 0,
        spCost: Number.parseInt(cells[4], 10) || 0,
        accuracy: cells[5] ?? "",
        critRate: cells[6] ?? "",
        power: Number.parseInt(cells[7], 10) || 0,
      });
    }
  });

  return rows.filter((skill) => skill.name);
}

function parsePage(html) {
  const $ = cheerio.load(html);

  const attachmentHeading = $("h3").filter((_, el) =>
    stripText($(el).text()).toLowerCase().includes("learnable attachment skills"),
  );
  let attachmentSkills = [];
  if (attachmentHeading.length > 0) {
  const sectionText = attachmentHeading.first().parent().text().toLowerCase();
    if (!sectionText.includes("does not possess")) {
      attachmentSkills = parseSkillTable($, "Learnable Attachment Skills", "attachment");
    }
  }

  return {
    traits: parseTraits($),
    description: parseDescription($),
    evolvesFrom: parseEvolutionNames($, "Evolves from"),
    evolvesTo: parseEvolutionNames($, "Evolves to"),
    specialSkills: parseSkillTable($, "Special Skills", "special"),
    attachmentSkills,
  };
}

async function fetchPage(slug) {
  const res = await fetch(pageUrl(slug), {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
    },
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }

  return res.text();
}

async function main() {
  const limitArg = process.argv.find((arg) => arg.startsWith("--limit="));
  const slugArg = process.argv.find((arg) => arg.startsWith("--slug="));
  const dryRun = process.argv.includes("--dry-run");
  const limit = limitArg ? Number.parseInt(limitArg.split("=")[1], 10) : Infinity;
  const onlySlug = slugArg ? slugArg.split("=")[1] : null;

  const raw = await fs.readFile(DIGIMON_JSON, "utf8");
  const digimon = JSON.parse(raw);

  let entries = digimon.map((entry) => ({
    entry,
    slug: slugFromImage(entry.image),
  }));

  if (onlySlug) {
    entries = entries.filter(({ slug }) => slug === onlySlug);
  }

  if (Number.isFinite(limit)) {
    entries = entries.slice(0, limit);
  }

  if (entries.length === 0) {
    console.error("No digimon entries matched.");
    process.exit(1);
  }

  const failures = [];
  let updated = 0;

  console.log(`Scraping ${entries.length} digimon pages from Grindosaur...\n`);

  for (const { entry, slug } of entries) {
    try {
      const html = await fetchPage(slug);
      const details = parsePage(html);

      entry.traits = details.traits;
      entry.description = details.description;
      entry.evolvesFrom = details.evolvesFrom;
      entry.evolvesTo = details.evolvesTo;
      entry.specialSkills = details.specialSkills;
      entry.attachmentSkills = details.attachmentSkills;

      console.log(
        `OK   ${entry.name} (${slug}) — traits:${details.traits.length} from:${details.evolvesFrom.length} to:${details.evolvesTo.length} special:${details.specialSkills.length} attach:${details.attachmentSkills.length}`,
      );
      updated++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`FAIL ${entry.name} (${slug}): ${message}`);
      failures.push({ name: entry.name, slug, message });
    }

    if (DELAY_MS > 0) await sleep(DELAY_MS);
  }

  if (!dryRun) {
    await fs.writeFile(DIGIMON_JSON, `${JSON.stringify(digimon, null, 2)}\n`);
    console.log(`\nWrote ${DIGIMON_JSON}`);
  } else {
    console.log("\nDry run — digimon.json not written.");
  }

  console.log(`Done: ${updated} updated, ${failures.length} failed.`);

  if (failures.length > 0) {
    const logPath = path.join(__dirname, "scrape-failures.log");
    const log = failures
      .map((item) => `${item.slug}\t${item.name}\t${item.message}`)
      .join("\n");
    await fs.writeFile(logPath, `${log}\n`);
    console.log(`Failures written to ${logPath}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
