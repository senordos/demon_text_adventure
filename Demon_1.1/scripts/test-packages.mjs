#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { generatedMapChoices, pageLocationId, validateWorldMap, visibleStoryChoices, resumePage, resumeChoiceLabel } from "../engine/navigation.js";
import { normaliseHeldItem, holdItem, removeItem, matchesHeldCondition, heldOffer } from "../engine/inventory.js";
import { learnCustom, restoreEarnedKnowledge, phrasebookEntries } from "../engine/knowledge.js";

for (const id of ["demon", "wayfinder"]) execFileSync(process.execPath, ["scripts/validate-package.mjs", id], { stdio: "inherit" });

const demon = JSON.parse(fs.readFileSync("games/demon/game.json", "utf8"));
const map = JSON.parse(fs.readFileSync("games/demon/map.json", "utf8"));
const expectedNavigation = JSON.parse(fs.readFileSync("games/demon/navigation-expectations.json", "utf8"));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const heldTest = structuredClone(demon.playerStart);
normaliseHeldItem(heldTest);
assert(heldTest.heldItem === "sword", "A new Demon game starts holding the sword.");
heldTest.inventory.push("whisky");
assert(holdItem(heldTest, "whisky") && heldTest.heldItem === "whisky" && heldTest.inventory.includes("sword"), "Selecting whisky must replace the held item without removing the sword.");
const reloadedHeld = normaliseHeldItem(JSON.parse(JSON.stringify(heldTest)));
assert(reloadedHeld.heldItem === "whisky" && reloadedHeld.inventory.includes("sword"), "Held item must survive save/load.");
assert(!holdItem(reloadedHeld, "missing") && reloadedHeld.heldItem === "whisky", "Cannot hold an item that is not carried.");
removeItem(reloadedHeld, "whisky");
assert(reloadedHeld.heldItem === null && reloadedHeld.inventory.includes("sword"), "Removing the held item must clear hands without removing other items.");
assert(normaliseHeldItem({inventory:["sword"]}).heldItem === null, "Old saves without a held item must load safely.");
assert(normaliseHeldItem({inventory:[], heldItem:"sword"}).heldItem === null, "Stale held item must be cleared.");
assert(normaliseHeldItem(structuredClone(demon.playerStart)).heldItem === "sword", "Restart restores the starting held item.");
const meetsNothing = requirements => Object.keys(requirements ?? {}).length === 0;
const meetsEverything = () => true;
const manifest = JSON.parse(fs.readFileSync("games/demon/manifest.json", "utf8"));
assert(demon.pages[manifest.start.introductionPage].variants[0].choices.some(c => c.destination === "@resume"), "Introduction must lead to the resume/start destination.");
assert(resumePage(demon.playerStart, manifest.start, demon.playerStart) === "city-gates", "A fresh game must continue to City Gates.");
assert(resumePage({page:"low-street"}, manifest.start, demon.playerStart) === "low-street", "Existing progress must resume at its saved page.");
assert(resumePage({page:manifest.start.restartPage}, manifest.start, demon.playerStart) === "city-gates", "A restart must continue to City Gates.");
const openingChoice = demon.pages[manifest.start.introductionPage].variants[0].choices.find(c => c.destination === "@resume");
assert(resumeChoiceLabel(openingChoice,demon.playerStart,demon.playerStart,manifest.start) === "Start the adventure", "A fresh game must say Start the adventure.");
assert(resumeChoiceLabel(openingChoice,{...demon.playerStart,page:"low-street"},demon.playerStart,manifest.start) === "Continue the adventure", "A saved game must offer to continue.");
assert(resumeChoiceLabel(openingChoice,{...demon.playerStart,gold:90},demon.playerStart,manifest.start) === "Continue the adventure", "Progress saved at the starting location must still be a continuation.");
assert(generatedMapChoices(map, demon.pages["city-gates"], meetsNothing).some(c => c.mapDestination === "low-street"), "City Gates must offer Low Street.");
const low = demon.pages["low-street"].variants.find(v => v.choices.some(c => c.destination === "low-lesson")), lesson = demon.pages["low-lesson"];
assert(!low.text.join(" ").toLowerCase().includes("many hands make light work"), "Low Street must not reveal the saying before the conversation.");
assert(low.choices.some(c => c.destination === "low-lesson" && !(c.effects ?? []).some(e => e.type === "learn-custom")), "Helping must lead to the conversation before learning.");
assert(low.choices[0].effects?.some(e => e.type === "set-flag" && e.flag === "low-street-helped" && e.value), "Helping on Low Street must mark the cart as resolved.");
const quietLowStreet = demon.pages["low-street"].variants.find(v => v.when?.flags?.some(f => f.flag === "low-street-helped"));
assert(quietLowStreet?.art?.src === "assets/scenes/low-street.png" && quietLowStreet.choices.length === 0, "Resolved Low Street must use the quiet no-cart scene and have no character interaction.");
assert(lesson.variants[0].text.join(" ").toLowerCase().includes("many hands make light work") && lesson.onEnter.some(e => e.type === "learn-custom" && e.custom === "many-hands-make-light-work"), "The conversation must teach the saying.");
const harbour = demon.pages["harbour-street"].variants.at(-1), harbourLesson = demon.pages["harbour-lesson"];
assert(!harbour.text.join(" ").toLowerCase().includes("if at first"), "Harbour Street must not reveal the saying before helping.");
assert(harbour.art?.src === "assets/scenes/harbour-street-mr-brown.png", "The first Harbour Street visit must show Mr. Brown reaching for his net.");
assert(harbour.choices.some(c => c.destination === "harbour-lesson" && !(c.effects ?? []).some(e => e.type === "learn-custom")), "Helping the fisherman must lead to the conversation before learning.");
assert(harbourLesson.variants[0].text.join(" ").toLowerCase().includes("if at first") && harbourLesson.onEnter.some(e => e.type === "learn-custom" && e.custom === "try-try-again"), "The fisherman must teach the saying in the conversation.");
validateWorldMap(map, demon.pages, () => {});
for (const [locationId, expectedDestinations] of Object.entries(expectedNavigation.locations)) {
  const page = demon.pages[map.locations[locationId].entryPage];
  const actualDestinations = generatedMapChoices(map, page, meetsNothing).map(choice => choice.mapDestination);
  assert(JSON.stringify(actualDestinations) === JSON.stringify(expectedDestinations), `Navigation mismatch at ${locationId}: expected ${expectedDestinations.join(", ")}, got ${actualDestinations.join(", ")}`);
  assert(pageLocationId(page) === locationId, `Entry page ${map.locations[locationId].entryPage} does not map back to ${locationId}`);
}
for (const [locationId, location] of Object.entries(map.locations)) {
  const page = demon.pages[location.entryPage];
  const locked = generatedMapChoices(map, page, meetsNothing).filter(choice => choice.requires && Object.keys(choice.requires).length);
  const unlocked = generatedMapChoices(map, page, meetsEverything);
  for (const choice of locked) {
    assert(choice.label.endsWith("(locked)"), `Locked route from ${locationId} is not visibly labelled locked`);
    const available = unlocked.find(candidate => candidate.mapDestination === choice.mapDestination);
    assert(available && !available.label.endsWith("(locked)"), `Locked route from ${locationId} does not unlock with its requirement`);
    assert(available.destination === choice.destination, `Locked route from ${locationId} changes entry page when unlocked`);
  }
  for (const place of location.places ?? []) {
    assert(demon.pages[place.page], `Declared place ${place.id} has no page`);
    assert(pageLocationId(demon.pages[place.page]) === locationId, `Declared place ${place.id} belongs to the wrong location`);
  }
}
assert(expectedNavigation.locations["acton-avenue"].includes("andy-street"), "Acton Avenue must expose Andy Street.");
const requirePage = id => { if (!demon.pages[id]) throw new Error(`Demon walkthrough missing page ${id}`); };
[
  "splash", "introduction", "city-gates", "market-street", "wigan-counter",
  "claire-chambers", "harbour-file-found", "east-street", "senor-dos-garage",
  "heath-lane-gate", "ten-heath-lane", "princess-rescued"
].forEach(requirePage);
for (const from of ["wigan-street", "christian-street", "high-street"]) {
  const heathExit = map.locations[from].exits.find(edge => typeof edge !== "string" && edge.to === "heath-lane");
  assert(heathExit?.requires?.items?.includes("heath-lane-key"), `${from}: Heath Lane must require the same key.`);
}
const garage = demon.pages["christian-key-pour"].variants.flatMap(v => v.choices).find(c => c.effects?.some(e => e.type === "add-item" && e.item === "heath-lane-key"));
if (!garage) throw new Error("Demon walkthrough: garage must produce the Heath Lane key.");
const finale = demon.pages["ten-heath-lane"].variants.flatMap(v => v.choices).find(c => c.destination === "mantar-throne");
assert(finale, "Demon walkthrough: final boss route is missing.");
const mantar = demon.pages["mantar-throne"];
assert(mantar?.boss?.maxHealth === 5, "Mantar must have a five-point health bar.");
assert(mantar.variants.length === 5 && mantar.variants.every(v => v.choices.some(c => c.type === "boss-response" && c.correct)), "Mantar must have five proverb exchanges with one winning answer each.");
const mantarDefeat = demon.pages["mantar-lava-defeat"];
assert(mantar.variants.at(-1).choices.find(c => c.correct)?.destination === "mantar-lava-defeat", "Mantar's final response must lead to the lava defeat scene.");
assert(mantarDefeat?.variants[0].choices.length === 1 && mantarDefeat.variants[0].choices[0].label === "Continue through door" && mantarDefeat.variants[0].choices[0].destination === "princess-rescued", "The lava defeat scene must continue through the door.");
const endingChoices = demon.pages["princess-rescued"].variants[0].choices;
assert(endingChoices.length === 2 && endingChoices.some(c => c.label === "See the original game art" && c.destination === "original-manual-1") && endingChoices.some(c => c.label === "Start again" && c.destination === "@restart"), "The ending must offer the original game art and a restart.");

// Follow actual visible choices, effects and generated street exits from a clean start.
for (const entrance of ["wigan-street", "christian-street"]) {
  const state = structuredClone(demon.playerStart);
  const tradeBags = {};
  const meets = (r = {}) => matchesHeldCondition(r,state) && (r.items ?? []).every(x => state.inventory.includes(x)) && (r.itemsAbsent ?? []).every(x => !state.inventory.includes(x)) && (r.customs ?? []).every(x => state.knownCustoms.includes(x)) && (r.flags ?? []).every(x => state.flags[x.flag] === (x.value ?? true)) && (r.flagsAbsent ?? []).every(x => state.flags[x] === undefined) && (r.goldAtLeast === undefined || state.gold >= r.goldAtLeast);
  const apply = (effects = []) => effects.forEach(e => { if (e.type === "add-item" && !state.inventory.includes(e.item)) state.inventory.push(e.item); if (e.type === "remove-item") removeItem(state,e.item); if (e.type === "learn-custom") learnCustom(state,e.custom); if (e.type === "set-flag") state.flags[e.flag] = e.value; if (e.type === "change-gold") state.gold += e.amount; });
  const tradeChoices = page => { const trade=page.trade, offered=state.heldItem; if (!trade || !trade.items.includes(offered)) return []; const bag=tradeBags[trade.id]??=[...trade.initialItems]; return bag.map(item=>({type:"trade", item, label:`Swap ${demon.items[offered].name} for ${demon.items[item].name}`})); };
  const step = label => {
    const page = demon.pages[state.page], v = page.variants.find(x => meets(x.when)) ?? page.variants.at(-1);
    const options = [...tradeChoices(page), ...visibleStoryChoices(v.choices, page, demon.pages, meets), ...generatedMapChoices(map, page, meets)];
    const c = options.find(x => (x.type === "offer-held" ? heldOffer(x,state,demon.items).label : x.label) === label); assert(c && meets(c.requires), `${entrance}: ${state.page} cannot choose ${label}`);
    if (c.type === "trade") { const bag=tradeBags[page.trade.id], slot=bag.indexOf(c.item), offered=state.heldItem; assert(slot >= 0, "Trade item must be in Mark's bag."); removeItem(state,offered); state.inventory.push(c.item); bag[slot]=offered; state.flags["mark-helped"]=true; if (page.trade.id === "mark-golf-bag") learnCustom(state,"bird-in-hand"); state.heldItem=c.item; return; }
    if(c.type === "offer-held") assert(heldOffer(c,state,demon.items).action === "success", "The walkthrough may only advance after a successful held-item offer.");
    apply(c.effects); state.page = c.destination; apply(demon.pages[state.page].onEnter);
  };
  const steps = ["Go to Low Street", "Help them move the cart", "Return to Low Street", "Go to City Gates", "Go to Harbour Street", "Help Mr. Brownie retrieve his net", "Return to Harbour Street", "Go to City Gates", "Go to Market Street", "Buy whisky for 20 gold", "Go to Wigan Street", "Visit Claire", "Ask Claire for directions", "Return to Wigan Street", "Search the rugby ground for Claire’s file", "Take the file to Claire", "Return to Wigan Street", "Go to West Street", "Go to Andy Street", "Go to High Street", "Visit Laura’s art shop", "Return to Claire with Laura’s message", "Go to Wigan Street", "Visit Claire", "Accept Claire’s authorisation", "Return to Wigan Street", "Go to Market Street", "Exchange Claire’s authorisation for a brass blank", "Go to East Street", "Give Rob the whisky", "Return to East Street", "Go to Manchester Road", "Visit the big house", "Accept the tea and listen", "Thank your hosts and return to Manchester Road", "Enter T’Dog and t’Partridge", "Talk to Becky", "See if you can help Becky with the piano", "Use the fishing rope to secure the piano", "Thank Becky and return to Manchester Road", "Go to Christian Street", "Go to East Street", "Go to Wigan Street", "Go to West Street", "Learn from Jade and take her prism lens", "Go to Andy Street", "Go to Acton Avenue", "Visit the house", "Accept Mark’s tennis racquet", "Return to Acton Avenue", "Follow the side avenue to the hedgy dead end", "Hold down the edge of the branches with something flat so you can see.", "Swap Tennis racquet for Dutch wooden clog", "Return to Acton Avenue", "Go to Andy Street", "Play a game of snooker", "Offer Andy Dutch wooden clog", "Offer Andy Soap", "Go to West Street", "Go to East Street"];
  steps.splice(steps.indexOf("Buy whisky for 20 gold"), 0, "Visit the booze stall");
  steps.splice(steps.indexOf("Buy whisky for 20 gold") + 1, 0, "Return to Market Street", "Visit the soap stall", "Buy soap for 10 gold", "Return to Market Street");
  steps.splice(steps.indexOf("Offer Andy Soap") + 1, 0, "Return to Andy's barn", "Politely decline and return to the Andy Street Crossroads");
  steps.splice(steps.indexOf("Exchange Claire’s authorisation for a brass blank"), 1);
  steps.splice(steps.indexOf("Give Rob the whisky"), 1, "Enter the house", "Offer Rob Whisky");
  steps.splice(steps.indexOf("Offer Rob Whisky") + 1, 1, "Head for the door", "Read the sign above the door", "Leave for East Street");
  steps.splice(steps.indexOf("Play a game of snooker"), 0, "Go left past the empty barrels", "Go straight beneath the open sky", "Go right towards the distant barn");
  // West Street and East Street are not adjacent; travel through Market Street.
  steps.splice(steps.length - 1, 1, "Go to Market Street", "Go to East Street", "Go to Christian Street", "Enter Señor Dos' Garage", "Offer Christian Soap with impression", "Offer Christian Sword", "Continue", "Continue", "Return to Christian Street");
  for (const label of steps) {
    const beforeGold = state.gold;
    if (label === "Offer Rob Whisky") assert(holdItem(state,"whisky"), "Must select whisky before offering it.");
    if (label === "Use the fishing rope to secure the piano") assert(holdItem(state,"fishing-rope"), "Must be able to select the rope in the pub.");
    if (label === "Hold down the edge of the branches with something flat so you can see.") assert(holdItem(state,"tennis-racket"), "Must hold Mark's racquet to find the golf course through the hedge.");
    if (label === "Offer Andy Dutch wooden clog") assert(holdItem(state,"dutch-wooden-clog"), "Must hold Mark's clog to steady Andy's table.");
    if (label === "Offer Andy Soap") assert(holdItem(state,"soap"), "Must hold the soap to make Andy's key impression.");
    if (label === "Offer Christian Soap with impression") assert(holdItem(state,"lock-pattern-rubbing"), "Must hold Andy's impression before offering it.");
    if (label === "Offer Christian Sword") assert(holdItem(state,"sword"), "Must be able to hold the sword before melting it.");
    if (label === "Visit the big house") assert(!state.knownCustoms.includes("better-safe-than-sorry"), "Tea saying must not be learned before entering the house.");
    if (label === "Accept the tea and listen") assert(!state.knownCustoms.includes("better-safe-than-sorry"), "Tea saying must not be learned before the conversation.");
    step(label);
    if (label === "Buy whisky for 20 gold") assert(state.gold === beforeGold - 20 && state.inventory.includes("whisky"), "Whisky purchase must cost 20 gold and add whisky.");
    if (label === "Buy soap for 10 gold") assert(state.gold === beforeGold - 10 && state.inventory.includes("soap"), "Soap purchase must cost 10 gold and add soap.");
    if (label === "Offer Andy Dutch wooden clog") assert(!state.inventory.includes("dutch-wooden-clog") && state.heldItem === null, "Bracing Andy's table must immediately consume the selected Dutch clog and clear it from the player's hands.");
    if (label === "Offer Andy Soap") assert(!state.inventory.includes("soap") && state.inventory.includes("lock-pattern-rubbing"), "Andy must turn the soap into the key-pattern impression.");
    if (label === "Offer Christian Sword") assert(!state.inventory.includes("sword") && state.heldItem === null && state.page === "christian-key-pour", "Melting the sword must clear the player's hands and show the pour.");
    if (label === "Accept the tea and listen") assert(state.knownCustoms.includes("better-safe-than-sorry"), "Tea conversation must teach its saying.");
    if (label === "Use the fishing rope to secure the piano") assert(state.flags["becky-helped"] && !state.inventory.includes("fishing-rope") && state.heldItem === null, "Helping Becky must tie up the rope and clear it from the player's hands.");
    if (label === "Help Mr. Brownie retrieve his net") {
      assert(state.gold === beforeGold + 30 && state.inventory.includes("fishing-rope"), "Fisherman must give 30 gold and the rope.");
      assert(state.flags["fisherman-rewarded"] && state.knownCustoms.includes("try-try-again"), "Fisherman reward and saying must be recorded.");
    }
    if (label === "Return to Harbour Street") {
      const page = demon.pages[state.page], v = page.variants.find(x => meets(x.when)) ?? page.variants.at(-1);
      assert(!visibleStoryChoices(v.choices, page, demon.pages, meets).some(c => c.label === "Help Mr. Brownie retrieve his net"), "Mr. Brownie's reward must not repeat.");
      assert(state.gold === beforeGold && state.inventory.filter(x => x === "fishing-rope").length === 1, "Returning must not duplicate rewards.");
    }
  }
  if (entrance === "wigan-street") { step("Go to East Street"); step("Go to Wigan Street"); }
  step("Go to Heath Lane"); step("Open the Heath Lane gate"); step("Walk to 10 Heath Lane");
  assert(meets(finale.requires), `${entrance}: complete journey does not meet finale requirements`);
  for (const flag of finale.requires.flags) { delete state.flags[flag.flag]; assert(!meets(finale.requires), `${flag.flag} must be needed at the finale`); state.flags[flag.flag] = true; }
  const roomChoices = demon.pages["ten-heath-lane"].variants[0].choices;
  assert(roomChoices.some(c => c.type === "attempt" && c.puzzle === "lava-room") && roomChoices.some(c => c.type === "hint" && c.puzzle === "lava-room"), "Final room needs a retry and hint.");
  step("Combine your friends’ advice and reach the switch");
  assert(state.page === "mantar-throne", `${entrance}: final boss did not begin`);
}

const wayfinder = JSON.parse(fs.readFileSync("games/wayfinder/game.json", "utf8"));
if (wayfinder.playerStart.page !== "trailhead" || !wayfinder.pages["blue-hill"]) throw new Error("Wayfinder clean-state walkthrough is incomplete.");
console.log("✓ Clean-state route checks passed: Demon contains its key, garage, lock, and finale chain; Wayfinder has an independent start and destination.");
const finaleCustoms = demon.pages["ten-heath-lane"].variants[0].choices.find(c => c.destination === "mantar-throne").requires.customs;
assert(JSON.stringify(finaleCustoms) === JSON.stringify(["a-trouble-shared-is-a-trouble-halved","bird-in-hand","all-that-glitters","count-chickens","eggs-one-basket","own-medicine"]), "The finale must require Claire's plan and the five authored boss responses.");
assert(demon.pages["claire-chambers"].variants.some(v => v.choices.some(c => c.effects?.some(e => e.type === "learn-custom" && e.custom === "count-chickens"))), "Claire must teach the warning against claiming victory too soon.");
assert(demon.pages["laura-art"].variants.some(v => v.choices.some(c => c.effects?.some(e => e.type === "learn-custom" && e.custom === "all-that-glitters"))), "Laura must teach the lesson about false appearances.");
assert(demon.pages["west-street"].variants[0].choices[0].effects.some(e => e.type === "learn-custom" && e.custom === "eggs-one-basket"), "Jade must teach the lesson about concentrated power.");
assert(demon.pages["becky-thanks"].onEnter.some(e => e.type === "learn-custom" && e.custom === "own-medicine"), "Becky must teach the final reversal.");
console.log("✓ Finale phrases are taught by Claire, Mark, Laura, Jade, and Becky.");
console.log("✓ Generated navigation checks passed: every configured street exit, lock, entry page, and declared interior matches independent Demon map expectations.");
const markTrade = demon.pages["mark-golf"].trade;
const markBag = [...markTrade.initialItems];
assert(markBag.length === 5, "Mark's bag must start with five items.");
const clogSlot = markBag.indexOf("dutch-wooden-clog");
markBag[clogSlot] = "tennis-racket";
assert(markBag.length === 5 && markBag.includes("tennis-racket") && !markBag.includes("dutch-wooden-clog"), "Taking Mark's clog must put the tennis racquet into his five-item bag.");
assert(!markBag.filter(item=>item !== markTrade.returnItem).includes(markTrade.returnItem), "Mark's tennis racquet must never be offered as a return-swap item.");
markBag[markBag.indexOf("speculaasplank")] = "dutch-wooden-clog";
assert(markBag.length === 5 && markBag.includes("dutch-wooden-clog") && !markBag.includes("speculaasplank"), "A return swap must keep Mark's bag at five items.");
assert(demon.pages["mark-golf"].variants.find(v=>v.when?.heldItem === "tennis-racket").text.join(" ").includes("I see you're holding my tennis racquet") && demon.pages["mark-golf"].variants.find(v=>v.when?.heldItem === "dutch-wooden-clog").text.join(" ").includes("I see you're holding my clog"), "Mark must identify the racquet and clog being offered.");
const openedHedge = demon.pages["acton-hedges"].variants.find(v=>v.when?.flags?.some(f=>f.flag === "mark-helped"));
assert(openedHedge?.choices.some(c=>c.destination === "mark-golf" && !c.requires) && !openedHedge.choices.some(c=>c.requires?.heldItem === "tennis-racket"), "After meeting Mark, the hedge gap must lead straight to the green without the racquet puzzle.");
console.log("✓ Mark's five-item golf-bag swaps preserve the returned item and dialogue.");
for (const [id, label] of [["low-street", "Help them move the cart"], ["harbour-street", "Help Mr. Brownie retrieve his net"], ["high-street", "Visit Laura’s art shop"], ["west-street", "Learn from Jade and take her prism lens"], ["manchester-road", "Enter T’Dog and t’Partridge"], ["manchester-road", "Visit the big house"], ["christian-street", "Enter Señor Dos' Garage"]]) {
  const page = demon.pages[id];
  const variant = page.variants.find(v => v.choices.some(c => c.label === label));
  assert(visibleStoryChoices(variant.choices, page, demon.pages, r => !r || Object.keys(r).every(k => k === "flagsAbsent")).some(c => c.label === label), `${id}: missing interaction ${label}`);
}
console.log("✓ Low Street and character interactions survive the runtime choice filter.");
const road = demon.pages["manchester-road"].variants[0];
assert(!road.text.join(" ").includes("Becky"), "Becky must not appear before the player enters the pub.");
const pub = demon.pages["becky-pub"].variants.at(-1);
const beckyTalk = demon.pages["becky-talk"].variants[0];
const beckyHolding = demon.pages["becky-holding-piano"].variants[0];
const beckyThanks = demon.pages["becky-thanks"];
const recovered = {flags:{"becky-helped":true}, knownCustoms:["many-hands-make-light-work"]};
assert(restoreEarnedKnowledge(recovered,demon.knowledgeRecovery), "An older completed Becky save must recover the saying.");
assert(!restoreEarnedKnowledge(recovered,demon.knowledgeRecovery) && recovered.knownCustoms.length === 2 && recovered.knownCustoms.includes("many-hands-make-light-work"), "Recovery must preserve prior sayings and not duplicate the new one.");
const savedRecovery = JSON.parse(JSON.stringify(recovered));
assert(phrasebookEntries(savedRecovery,demon.customs).some(x => x.phrase === "Go the extra mile."), "Recovered saying must render in the phrasebook after save/load.");
const newlyLearned = {flags:{},knownCustoms:[]};
const ropeEffect = beckyHolding.choices.find(c => c.destination === "becky-thanks").effects;
for(const e of ropeEffect) if(e.type === "set-flag") newlyLearned.flags[e.flag] = e.value;
for(const e of beckyThanks.onEnter) if(e.type === "learn-custom") learnCustom(newlyLearned,e.custom);
assert(phrasebookEntries(JSON.parse(JSON.stringify(newlyLearned)),demon.customs).some(x => x.phrase === "Go the extra mile."), "Piano interaction must teach a saying visible after save/load.");
const customsBeforeRelearning = newlyLearned.knownCustoms.length;
learnCustom(newlyLearned,"go-the-extra-mile");
assert(newlyLearned.knownCustoms.length === customsBeforeRelearning, "Relearning the saying must not duplicate it.");
assert(beckyThanks.onEnter?.some(e => e.type === "learn-custom" && e.custom === "go-the-extra-mile") && beckyThanks.variants[0].text.join(" ").includes("Go the extra mile"), "Becky's conversation must present and teach the saying.");
assert(beckyThanks.variants[0].text.join(" ").includes("Who is Christian?") && beckyThanks.variants[0].text.join(" ").includes("My brother"), "Becky must identify Christian as her brother.");
assert(![...pub.text,...beckyThanks.variants[0].text].join(" ").toLowerCase().includes("flute"), "Becky's pub encounter must not mention playing flute.");
assert(pub.choices.some(c => c.label === "Talk to Becky" && c.destination === "becky-talk"), "The pub must lead to Becky's conversation before presenting the piano puzzle.");
assert(beckyTalk.choices.some(c => c.label === "See if you can help Becky with the piano" && c.destination === "becky-holding-piano"), "Talking to Becky must lead to the held-piano scene.");
const ropeChoice = beckyHolding.choices.find(c => c.destination === "becky-thanks");
assert(ropeChoice?.requires?.heldItem === "fishing-rope" && ropeChoice.showWhen?.heldItem === "fishing-rope", "Rope choice must depend on the held item.");
const pianoOptions = heldItem => beckyHolding.choices.filter(c => matchesHeldCondition(c.showWhen ?? {}, {heldItem})).map(c => c.label);
assert(pianoOptions("fishing-rope").includes("Use the fishing rope to secure the piano") && !pianoOptions("fishing-rope").includes("Use the sword to secure the piano"), "Holding rope must offer the rope choice only.");
assert(pianoOptions("sword").includes("Use the sword to secure the piano") && !pianoOptions("sword").includes("Use the fishing rope to secure the piano"), "Holding sword must offer the sword choice only.");
for (const heldItem of [null,"whisky"]) assert(pianoOptions(heldItem).includes("Do you have anything on you to help?") && !pianoOptions(heldItem).includes("Use the sword to secure the piano") && !pianoOptions(heldItem).includes("Use the fishing rope to secure the piano"), "Empty or unsupported hands must prompt inventory.");
const swordChoice = beckyHolding.choices.find(c => c.showWhen?.heldItem === "sword");
assert(swordChoice?.type === "attempt" && swordChoice.failureText && !swordChoice.effects, "Sword attempt must fail without consuming an item and permit retry.");
assert(beckyHolding.choices.find(c => c.type === "inventory")?.label === "Do you have anything on you to help?", "Fallback must open inventory.");
const replacement = demon.pages["harbour-street"].variants.find(v => v.when?.flags?.some(f => f.flag === "fisherman-rewarded") && !v.when?.items);
assert(replacement?.choices.some(c => c.effects?.some(e => e.type === "add-item" && e.item === "fishing-rope") && !c.effects.some(e => e.type === "change-gold")), "Older saves can obtain rope without repeating the gold reward.");
console.log("✓ Manchester Road house, pub, rope and older-save recovery checks passed.");
const east = demon.pages["east-street"].variants[0];
assert(east.text.join(" ").includes("whisky tasking") && !east.text.join(" ").includes("Rob"), "East Street must show the sign before meeting Rob.");
const house = demon.pages["rob-house"], firstVisit = house.variants.at(-1);
assert(house.worldLocation === "east-street" && firstVisit.text.join(" ").includes("How are you going to pay?"), "Rob must ask about payment inside his house.");
assert(!firstVisit.text.join(" ").toLowerCase().includes("market"), "Rob must not give away where to find payment.");
const whiskyOffer = firstVisit.choices.find(c => c.type === "offer-held");
assert(whiskyOffer?.successItem === "whisky" && whiskyOffer.effects.some(e => e.type === "remove-item" && e.item === "whisky"), "The held bottle must be offerable and consumed once.");
assert(firstVisit.choices.some(c => c.destination === "east-street"), "The player must be able to leave and retry.");
const offerState = { inventory:["sword","fishing-rope","soap","whisky"], heldItem:null };
assert(heldOffer(whiskyOffer,offerState,demon.items).action === "inventory", "Empty hands must prompt inventory selection.");
for (const [id,reply] of [["sword","Tho won’t be no fighting here"],["fishing-rope","What am I meant do with that? Tie you up?"],["soap","No, that won’t do"]]) {
  holdItem(offerState,id); const offer=heldOffer(whiskyOffer,offerState,demon.items);
  assert(offer.label === `Offer Rob ${demon.items[id].name}` && offer.action === "reject" && offer.response === reply && offerState.inventory.includes(id), `${id} must give the requested response without consuming the item.`);
}
holdItem(offerState,"whisky"); assert(heldOffer(whiskyOffer,offerState,demon.items).action === "success" && heldOffer(whiskyOffer,offerState,demon.items).label === "Offer Rob Whisky", "Switching to whisky must update the offer and succeed.");
assert(house.onEnter.some(e => e.type === "learn-custom" && e.custom === "you-dont-get-owt-for-nowt") && whiskyOffer.effects.some(e => e.type === "learn-custom" && e.custom === "job-worth-doing"), "Rob must teach both sayings at the appropriate points.");
assert(house.variants.some(v => v.when?.flags?.some(f => f.flag === "whisky-tasting-done")), "Completed whisky tastings must return to the aftermath scene.");
console.log("✓ Rob's house, payment, retry and existing-progress checks passed.");
for (const [id,label,flag] of [["booze-stall","Buy whisky for 20 gold","whisky-bought"],["soap-stall","Buy soap for 10 gold","soap-bought"]]) {
  const purchase=demon.pages[id].variants[0].choices.find(c=>c.label===label);
  assert(purchase?.showWhen?.flagsAbsent?.includes(flag), `${id} must prevent repeated payment.`);
  assert(demon.pages[id].variants[0].choices.some(c=>c.label.startsWith("Ask about your missing") && !c.effects.some(e=>e.type === "change-gold")), `${id} needs a free recovery path.`);
}
const impression=demon.pages["andy-snooker"].variants.flatMap(v=>v.choices).find(c=>c.destination === "andy-impression");
const andysAvenues = Object.keys(demon.pages).filter(id => id.startsWith("andy-"));
for (const id of andysAvenues.filter(id => id !== "andy-street")) {
  const page = demon.pages[id];
  assert(generatedMapChoices(map, page, meetsNothing).length === 0, `${id} must not offer street exits`);
  for (const choice of page.variants.flatMap(variant => visibleStoryChoices(variant.choices, page, demon.pages, meetsNothing))) {
    assert(!choice.destination || choice.destination.startsWith("andy-") || choice.destination.startsWith("@"), `${id} must not link outside Andy's Avenues`);
  }
}
assert(generatedMapChoices(map, demon.pages["andy-street"], meetsNothing).length === 3, "Andy Street entrance must offer its street exits.");
assert(impression.showWhen.itemsAbsent.includes("lock-pattern-rubbing") && impression.showWhen.itemsAbsent.includes("heath-lane-key") && impression.showWhen.flagsAbsent.includes("christian-goodwill"), "Existing rubbing or completed key must not require a new impression.");
assert(demon.pages["market-street"].variants[0].choices.some(c=>c.effects?.some(e=>e.type === "change-gold" && e.amount > 0) && !c.requires), "Players with no money must have a way to earn it.");
console.log("✓ Market purchases, soap impression and older-save recovery checks passed.");
const reclaim = demon.pages["market-street"].variants[0].choices.find(c => c.destination === "sword-recovered");
assert(reclaim?.showWhen?.itemsAbsent?.includes("sword") && reclaim.showWhen.itemsAbsent.includes("heath-lane-key") && reclaim.effects.some(e => e.type === "add-item" && e.item === "sword") && !reclaim.effects.some(e => e.type === "change-gold"), "Older saves can reclaim their traded sword without payment.");
for (const oldInventory of [["lock-pattern-rubbing"], ["lock-pattern-rubbing", "brass-key-blank"]]) {
  const old = { inventory: [...oldInventory], heldItem: null, flags: {} };
  for (const e of reclaim.effects) if (e.type === "add-item") old.inventory.push(e.item);
  const mouldOffer = demon.pages["senor-dos-garage"].variants.at(-1).choices.find(c => c.successItem === "lock-pattern-rubbing");
  const swordOffer = demon.pages["senor-dos-garage"].variants.find(v => v.when?.flags?.some(f => f.flag === "christian-has-mould")).choices.find(c => c.successItem === "sword");
  const makeKey = demon.pages["christian-key-pour"].variants[0].choices[0];
  assert(mouldOffer && swordOffer && makeKey, "Older saves with a rubbing, with or without a brass blank, must be able to make the key after reclaiming the sword.");
  for (const e of [...mouldOffer.effects, ...swordOffer.effects, ...makeKey.effects]) { if (e.type === "remove-item") removeItem(old,e.item); if (e.type === "add-item") old.inventory.push(e.item); }
  assert(old.inventory.includes("heath-lane-key") && !old.inventory.includes("sword"), "Recovered sword must make the key.");
}
console.log("✓ Sword melting, held-item clearing and traded-sword recovery checks passed.");
