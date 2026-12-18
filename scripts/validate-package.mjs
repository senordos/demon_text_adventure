#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateWorldMap } from "../engine/navigation.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const selected = process.argv[2] ?? "demon";
const fail = message => { throw new Error(`[${selected}] ${message}`); };
const read = file => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (error) { fail(`cannot read ${path.relative(root, file)}: ${error.message}`); } };
const registry = read(path.join(root, "content/packages.json"));
const manifestRef = registry.packages?.[selected];
if (!manifestRef) fail("unknown package in content/packages.json");
const manifestFile = path.resolve(root, "content", manifestRef);
const manifest = read(manifestFile);
const packageDir = path.dirname(manifestFile);
if (manifest.formatVersion !== 1) fail("unsupported formatVersion (expected 1)");
if (manifest.engine?.id !== "page-adventure") fail("engine.id must be page-adventure");
for (const field of ["content.game", "content.world", "save.key", "start.splashPage", "start.introductionPage"]) {
  let value = manifest; for (const part of field.split(".")) value = value?.[part]; if (!value) fail(`missing manifest field ${field}`);
}
if (!Array.isArray(manifest.assets?.required)) fail("assets.required must be an array");
for (const asset of manifest.assets.required) if (!fs.existsSync(path.join(packageDir, asset))) fail(`missing package asset ${asset}`);
const game = read(path.join(packageDir, manifest.content.game));
for (const rule of game.knowledgeRecovery ?? []) if (!rule.flag || !game.customs?.[rule.custom]) fail("invalid knowledge recovery rule");
const world = read(path.join(packageDir, manifest.content.world));
if (!game.pages?.[game.playerStart?.page]) fail("playerStart.page does not exist");
for (const pageId of [manifest.start.splashPage, manifest.start.introductionPage]) if (!game.pages[pageId]) fail(`start page ${pageId} does not exist`);
const checkRequirements = (requirements = {}, context) => {
  const allowed = new Set(["items", "itemsAbsent", "customs", "flags", "flagsAbsent", "puzzles", "goldAtLeast", "healthAtLeast", "heldItem", "heldItemNotIn"]);
  for (const key of Object.keys(requirements)) if (!allowed.has(key)) fail(`${context} uses unsupported requirement ${key}`);
  for (const item of [...(requirements.items ?? []), ...(requirements.itemsAbsent ?? []), ...(requirements.heldItem === undefined ? [] : [requirements.heldItem]), ...(requirements.heldItemNotIn ?? [])]) if (!game.items?.[item]) fail(`${context} needs unknown item ${item}`);
  for (const custom of requirements.customs ?? []) if (!game.customs?.[custom]) fail(`${context} needs unknown knowledge ${custom}`);
  for (const puzzle of requirements.puzzles ?? []) if (!game.puzzles?.[puzzle.id]) fail(`${context} needs unknown puzzle ${puzzle.id}`);
};
try { validateWorldMap(world, game.pages, checkRequirements); } catch (error) { fail(error.message); }
for (const [pageId, page] of Object.entries(game.pages ?? {})) for (const variant of page.variants ?? []) {
  if (!variant.art?.src || !fs.existsSync(path.join(packageDir, variant.art.src))) fail(`page ${pageId} has missing art ${variant.art?.src ?? ""}`);
  checkRequirements(variant.when, `variant on ${pageId}`);
  for (const choice of variant.choices ?? []) {
    checkRequirements(choice.requires, `choice ${choice.label}`); checkRequirements(choice.showWhen, `choice ${choice.label}`);
    if (choice.destination && !["@resume", "@restart"].includes(choice.destination) && !game.pages[choice.destination]) fail(`choice ${choice.label} points to unknown page ${choice.destination}`);
    if (["attempt", "hint"].includes(choice.type) && !game.puzzles?.[choice.puzzle]) fail(`choice ${choice.label} uses unknown puzzle ${choice.puzzle}`);
  }
}
console.log(`✓ ${selected}: manifest, assets, content references, and reciprocal map graph are valid.`);
