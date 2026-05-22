const fs = require("fs");
const path = require("path");

const IMAGES_FILE = path.join(__dirname, "images.txt");
const OUTPUT_DIR = path.join(__dirname, "../public/images/digimon");
const DELAY_MS = 150;

function parseLine(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;

  const space = trimmed.indexOf(" ");
  if (space === -1) {
    console.warn(`Skipping invalid line (expected "slug url"): ${trimmed}`);
    return null;
  }

  const slug = trimmed.slice(0, space).trim();
  const url = trimmed.slice(space + 1).trim();

  if (!slug || !url.startsWith("http")) {
    console.warn(`Skipping invalid line: ${trimmed}`);
    return null;
  }

  return { slug, url };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function downloadImage(slug, url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "digidle/0.1 (local asset download)",
      Accept: "image/*",
    },
    redirect: "follow",
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("image")) {
    throw new Error(`Unexpected content-type: ${contentType || "unknown"}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  const filePath = path.join(OUTPUT_DIR, `${slug}.png`);
  await fs.promises.writeFile(filePath, buffer);
}

async function main() {
  const limitArg = process.argv.find((a) => a.startsWith("--limit="));
  const limit = limitArg ? Number.parseInt(limitArg.split("=")[1], 10) : Infinity;

  if (!fs.existsSync(IMAGES_FILE)) {
    console.error(`Missing ${IMAGES_FILE}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(IMAGES_FILE, "utf8");
  const entries = raw
    .split(/\r?\n/)
    .map(parseLine)
    .filter(Boolean)
    .slice(0, Number.isFinite(limit) ? limit : undefined);

  if (entries.length === 0) {
    console.error("No entries found in images.txt");
    process.exit(1);
  }

  await fs.promises.mkdir(OUTPUT_DIR, { recursive: true });

  let ok = 0;
  let failed = 0;
  const failures = [];

  console.log(`Downloading ${entries.length} images to ${OUTPUT_DIR}\n`);

  for (const { slug, url } of entries) {
    const filePath = path.join(OUTPUT_DIR, `${slug}.png`);

    if (fs.existsSync(filePath)) {
      console.log(`SKIP ${slug} (already exists)`);
      ok++;
      continue;
    }

    try {
      await downloadImage(slug, url);
      console.log(`OK   ${slug}`);
      ok++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`FAIL ${slug}: ${message}`);
      failures.push({ slug, url, message });
      failed++;
    }

    if (DELAY_MS > 0) await sleep(DELAY_MS);
  }

  console.log(`\nDone: ${ok} ok, ${failed} failed, ${entries.length} total`);

  if (failures.length > 0) {
    const logPath = path.join(__dirname, "download-failures.log");
    const log = failures
      .map((f) => `${f.slug}\t${f.message}\t${f.url}`)
      .join("\n");
    await fs.promises.writeFile(logPath, log + "\n");
    console.log(`Failures written to ${logPath}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
