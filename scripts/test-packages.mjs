#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";

for (const id of ["demon", "wayfinder"]) execFileSync(process.execPath, ["scripts/validate-package.mjs", id], { stdio: "inherit" });

const demon = JSON.parse(fs.readFileSync("games/demon/game.json", "utf8"));
const map = JSON.parse(fs.readFileSync("games/demon/map.json", "utf8"));
const requirePage = id => { if (!demon.pages[id]) throw new Error(`Demon walkthrough missing page ${id}`); };
[
  "splash", "introduction", "city-gates", "market-street", "wigan-counter",
  "claire-chambers", "harbour-file-found", "east-street", "senor-dos-garage",
  "heath-lane-gate", "ten-heath-lane", "princess-rescued"
].forEach(requirePage);
const heathExit = map.locations["wigan-street"].exits.find(edge => typeof edge !== "string" && edge.to === "heath-lane");
if (!heathExit?.requires?.items?.includes("heath-lane-key")) throw new Error("Demon walkthrough: Heath Lane must remain key-locked.");
const garage = demon.pages["senor-dos-garage"].variants.flatMap(v => v.choices).find(c => c.effects?.some(e => e.type === "add-item" && e.item === "heath-lane-key"));
if (!garage) throw new Error("Demon walkthrough: garage must produce the Heath Lane key.");
const finale = demon.pages["ten-heath-lane"].variants.flatMap(v => v.choices).find(c => c.custom === "a-trouble-shared-is-a-trouble-halved");
if (!finale) throw new Error("Demon walkthrough: final Old Custom route is missing.");

const wayfinder = JSON.parse(fs.readFileSync("games/wayfinder/game.json", "utf8"));
if (wayfinder.playerStart.page !== "trailhead" || !wayfinder.pages["blue-hill"]) throw new Error("Wayfinder clean-state walkthrough is incomplete.");
console.log("✓ Clean-state route checks passed: Demon contains its key, garage, lock, and finale chain; Wayfinder has an independent start and destination.");
