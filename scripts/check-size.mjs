import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const rootDir = path.resolve(import.meta.dirname, "..");
const libDir = path.join(rootDir, "lib");

const KB = 1024;

function walkMjs(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMjs(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".mjs")) {
      results.push(fullPath);
    }
  }
  return results;
}

function measureFile(filePath) {
  const content = fs.readFileSync(filePath);
  return {
    raw: content.length,
    gzip: gzipSync(content, { level: 9 }).length,
  };
}

function formatKb(bytes) {
  return `${(bytes / KB).toFixed(2)} KB`;
}

if (!fs.existsSync(libDir)) {
  console.error('Missing "lib/" directory. Run "npm run build" first.');
  process.exit(1);
}

const mjsFiles = walkMjs(libDir);
if (mjsFiles.length === 0) {
  console.error('No .mjs files found in "lib/". Run "npm run build" first.');
  process.exit(1);
}

let totalRaw = 0;
let totalGzip = 0;
for (const file of mjsFiles) {
  const size = measureFile(file);
  totalRaw += size.raw;
  totalGzip += size.gzip;
}

const checks = [
  {
    label: "lib/**/*.mjs (total)",
    ...{ raw: totalRaw, gzip: totalGzip },
    budget: 15 * KB,
  },
  {
    label: "lib/index.mjs",
    ...measureFile(path.join(libDir, "index.mjs")),
    budget: null,
  },
  {
    label: "lib/guards/primitive.mjs",
    ...measureFile(path.join(libDir, "guards/primitive.mjs")),
    budget: null,
  },
  {
    label: "lib/guards/compound.mjs",
    ...measureFile(path.join(libDir, "guards/compound.mjs")),
    budget: null,
  },
  {
    label: "lib/guards/node.mjs",
    ...measureFile(path.join(libDir, "guards/node.mjs")),
    budget: 2 * KB,
  },
  {
    label: "lib/guards/web.mjs",
    ...measureFile(path.join(libDir, "guards/web.mjs")),
    budget: 2 * KB,
  },
  {
    label: "lib/debug.mjs",
    ...measureFile(path.join(libDir, "debug.mjs")),
    budget: 4 * KB,
  },
  {
    label: "lib/standard.mjs",
    ...measureFile(path.join(libDir, "standard.mjs")),
    budget: 2 * KB,
  },
];

const labelWidth = Math.max("Target".length, ...checks.map((c) => c.label.length));
let failed = false;

console.log(
  `${"Target".padEnd(labelWidth)}  ${"Raw".padStart(10)}  ${"Gzip".padStart(10)}  ${"Budget".padStart(10)}  Status`,
);
console.log(`${"-".repeat(labelWidth)}  ${"-".repeat(10)}  ${"-".repeat(10)}  ${"-".repeat(10)}  ------`);

for (const check of checks) {
  const overBudget = check.budget !== null && check.gzip > check.budget;
  if (overBudget) {
    failed = true;
  }

  const budgetText = check.budget !== null ? formatKb(check.budget) : "-";
  const statusText = check.budget === null ? "INFO" : overBudget ? "FAIL" : "PASS";

  console.log(
    `${check.label.padEnd(labelWidth)}  ${formatKb(check.raw).padStart(10)}  ${formatKb(check.gzip).padStart(10)}  ${budgetText.padStart(10)}  ${statusText}`,
  );
}

if (failed) {
  process.exit(1);
}
