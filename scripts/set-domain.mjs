#!/usr/bin/env node
/*
 * Point the site's absolute URLs at the custom domain.
 *
 *   node scripts/set-domain.mjs                          # dry run, default domain
 *   node scripts/set-domain.mjs 2ndhomekitchenandcake.com
 *   node scripts/set-domain.mjs --write                  # apply default domain
 *   node scripts/set-domain.mjs 2ndhomekitchenandcakes.com --write
 *
 * Replaces the GitHub Pages origin in canonical, og:url, og:image,
 * twitter:image, JSON-LD and the README production link. Safe to rerun.
 */
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const OLD = /https?:\/\/dera-prog\.github\.io\/2nd-Home-Kitchen-Cakes/g;
const DEFAULT_DOMAIN = "2ndhomekitchenandcakes.com";

const args = process.argv.slice(2);
const write = args.includes("--write");
const raw = args.find((arg) => !arg.startsWith("--")) || DEFAULT_DOMAIN;
const domain = raw
  .trim()
  .toLowerCase()
  .replace(/^https?:\/\//, "")
  .replace(/\/.*$/, "")
  .replace(/^www\./, "");

if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(domain)) {
  console.error(`Not a valid domain: ${raw}`);
  process.exit(1);
}

const target = "https://" + domain;

const walk = async (dir) => {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await walk(path)));
    else if (entry.name.endsWith(".html")) found.push(path);
  }
  return found;
};

const files = [...(await walk(join(root, "web"))), join(root, "README.md")];
const changed = [];
let total = 0;

for (const file of files) {
  const text = await readFile(file, "utf8");
  const matches = text.match(OLD);
  if (!matches) continue;
  total += matches.length;
  changed.push({ file: relative(root, file), count: matches.length });
  if (write) await writeFile(file, text.replace(OLD, target), "utf8");
}

if (!changed.length) {
  console.log(`No GitHub Pages URLs found. Nothing to change for ${target}.`);
  process.exit(0);
}

console.log(`${write ? "Updated" : "Would update"} ${total} URL${total === 1 ? "" : "s"} in ${changed.length} files → ${target}`);
for (const { file, count } of changed) console.log(`  ${count}  ${file}`);

if (!write) {
  console.log("\nDry run only. Add --write to apply.");
  process.exit(0);
}

let remaining = 0;
for (const { file } of changed) {
  if ((await readFile(join(root, file), "utf8")).match(OLD)) remaining++;
}
if (remaining) {
  console.error(`\n${remaining} files still contain the old origin.`);
  process.exit(1);
}
console.log("\nDone. Review the diff, commit, and push.");
