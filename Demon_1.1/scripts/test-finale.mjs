import fs from "node:fs";
import assert from "node:assert/strict";
import { learnCustom, restoreEarnedKnowledge } from "../engine/knowledge.js";
import { visibleStoryChoices, generatedMapChoices } from "../engine/navigation.js";

const game = JSON.parse(fs.readFileSync("games/demon/game.json", "utf8"));
const map = JSON.parse(fs.readFileSync("games/demon/map.json", "utf8"));
const state = structuredClone(game.playerStart);
const apply = effects => (effects ?? []).forEach(e => {
  if (e.type === "learn-custom") learnCustom(state, e.custom);
  if (e.type === "set-flag") state.flags[e.flag] = e.value;
});
const meets = (r = {}) => (r.customs ?? []).every(id => state.knownCustoms.includes(id)) && (r.flags ?? []).every(f => state.flags[f.flag] === (f.value ?? true)) && (r.flagsAbsent ?? []).every(id => state.flags[id] === undefined);

apply(game.pages["laura-art"].onEnter);
assert(state.knownCustoms.includes("all-that-glitters"));
for (const variant of game.pages["laura-art"].variants) assert(variant.text.some(t => typeof t === "string" && t.toLowerCase().includes("all that glitters")));
const old = { flags: { "laura-mystery-asked": true, "becky-helped": true }, knownCustoms: [] };
restoreEarnedKnowledge(old, game.knowledgeRecovery);
assert(old.knownCustoms.includes("all-that-glitters") && old.knownCustoms.includes("own-medicine"));
apply(game.pages["claire-chambers"].variants.flatMap(v => v.choices).find(c => c.label === "Accept Claire’s help").effects);
apply(game.pages["jade-prism-lesson"].variants[0].choices.find(c => c.effects?.some(e => e.custom === "eggs-one-basket")).effects);
apply(game.pages["becky-thanks"].onEnter);
apply(game.pages["mark-golf"].onEnter);
const expected = ["bird-in-hand", "all-that-glitters", "count-chickens", "eggs-one-basket", "own-medicine"];
const hintLocations = ["Acton Avenue", "High Street", "Wigan Street", "West Street", "Manchester Road"];
for (const [i, id] of expected.entries()) {
  const page = game.pages["mantar-throne"];
  const variant = page.variants.find(v => meets(v.when));
  assert.equal(variant, page.variants[i]);
  const choices = visibleStoryChoices(variant.choices, page, game.pages, meets);
  const answer = choices.find(c => c.type === "boss-response" && c.correct);
  assert(answer && answer.showWhen.customs.includes(id), `Missing correct response for ${id}`);
  const hint = choices.find(c => c.type === "hint");
  assert(game.puzzles[hint.puzzle].hintsWithoutAttempt && game.puzzles[hint.puzzle].hints.length);
  assert(game.puzzles[hint.puzzle].hints.every(text => text.includes(hintLocations[i])), `Every hint for ${id} must name its source location`);
  assert(generatedMapChoices(map, page, meets, "mantar-throne").some(c => c.destination === "heath-lane"), "Player must be able to retreat for missing sayings");
  apply(answer.effects);
  if (i === 4) assert.equal(answer.destination, "mantar-lava-defeat");
}
assert.equal(game.pages["mantar-lava-defeat"].variants[0].choices[0].destination, "princess-rescued");
console.log("✓ Finale teachings, old-save recovery, hints, retreat and all five winning responses checked.");
