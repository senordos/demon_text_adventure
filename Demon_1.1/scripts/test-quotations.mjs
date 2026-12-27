import fs from "node:fs";
import assert from "node:assert/strict";

const game = JSON.parse(fs.readFileSync("games/demon/game.json", "utf8"));
const normalise = text => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const contains = (variant, id) => normalise(variant.text.map(t => typeof t === "string" ? t : t.text).join(" ")).includes(normalise(game.customs[id].phrase));
const lessons = {
  "market-gatekeeper": ["shy-bairns-get-nowt"],
  "harbour-advice": ["where-theres-muck-theres-brass"],
  "rob-house": ["you-dont-get-owt-for-nowt"],
  "low-lesson": ["many-hands-make-light-work"],
  "harbour-lesson": ["try-try-again"],
  "laura-art": ["all-that-glitters"],
  "becky-thanks": ["go-the-extra-mile", "a-problem-shared-is-a-problem-halved", "own-medicine"],
  "manchester-house": ["better-safe-than-sorry"],
  "manchester-tea": ["better-safe-than-sorry"],
  "mark-golf": ["bird-in-hand"]
};
for (const [pageId, ids] of Object.entries(lessons)) {
  const page = game.pages[pageId];
  for (const id of ids) {
    assert(page.onEnter?.some(e => e.type === "learn-custom" && e.custom === id), `${pageId} must record ${id}`);
    for (const variant of page.variants) assert(contains(variant, id), `${pageId} must show ${id} in every variant`);
  }
}
const choiceLessons = [
  ["jade-prism-lesson", "Thank Jade and return to West Street", "jade-prism-lesson", 0, ["measure-twice-cut-once", "eggs-one-basket"]],
  ["claire-chambers", "Accept Claire’s help", "claire-chambers", 0, ["a-trouble-shared-is-a-trouble-halved", "count-chickens"]],
  ["rob-house", "Offer Rob an item", "rob-evening", 0, ["job-worth-doing"]]
];
for (const [source, label, scene, variantIndex, ids] of choiceLessons) {
  const choices = game.pages[source].variants.flatMap(v => v.choices).filter(c => c.label === label);
  assert(choices.length, `Missing choice ${label}`);
  for (const id of ids) {
    assert(choices.every(c => c.effects?.some(e => e.type === "learn-custom" && e.custom === id)), `${source} must record ${id}`);
    assert(contains(game.pages[scene].variants[variantIndex], id), `${scene} must show ${id}`);
  }
}
const covered = new Set([...Object.values(lessons).flat(), ...choiceLessons.flatMap(x => x[4])]);
assert.deepEqual([...covered].sort(), Object.keys(game.customs).sort(), "Every registered quotation needs a teaching check");
console.log(`✓ All ${covered.size} quotations have matching teaching text and recorded knowledge.`);
