# Demon — technical specification

## 1. Product decision

**The Page Adventure engine will run installable, offline-capable static web games (a Progressive Web App).** Demon is its first package. It opens in a browser, can be installed to a phone or desktop home screen, and has no server, account, database, or ongoing hosting cost beyond static-file hosting.

After a player's first successful visit, all game code, fonts, scene art, and content should be cached locally. Starting or continuing a game should therefore work with the device completely offline.

This is the best first release format: it feels app-like, works everywhere, is very small, and can later be packaged for app stores using a wrapper only if that proves worthwhile. GitHub Pages, Cloudflare Pages, or Netlify would be suitable low-cost hosting choices; the release choice can wait until a playable build exists.

## 2. Technology

| Concern | Decision |
| --- | --- |
| Language | TypeScript |
| UI | Plain HTML/CSS plus small TypeScript modules; no framework dependency initially |
| Build | Vite |
| Runtime | Modern evergreen browsers (mobile and desktop) |
| Content format | A data-only JSON game definition loaded by the runtime; YAML authoring can be added later if it compiles to the same JSON format |
| Persistence | `localStorage`, with an export/import save option later |
| Offline | Web app manifest and service worker generated at build time |
| Automated checks | Unit tests for state rules and content validation; browser smoke test for a full winning route |

The deliberate non-framework choice keeps the game close to its GW-BASIC roots: a compact, readable engine and content that can be understood without a large web stack. It remains easy to adopt a UI framework later if evidence says it helps.

## 3. Experience requirements

- Present one illustrated text-adventure **screen** at a time.
- Offer numbered choices (`1`–`9`) that work by click/tap and keyboard.
- Show concise location/status text, a 16:10 scene illustration, choices, and a compact persistent status panel. Demon currently uses 320×200 retro-style location scenes.
- Preserve the original palette principle: situation/location in red, choices in green, with accessible contrast and no colour-only meaning.
- Support restart, undo last decision (where technically safe), save/continue, and an optional “start fresh” mode.
- Be deterministic by default: the same choices from the same state yield the same result. Any later randomness must be declared in content and seeded for replayability.
- Support data-driven **Old Customs**: learnable English, northern, local, or family sayings whose practical meaning unlocks a social or physical puzzle action. They are not insult exchanges or sword-fight responses. Players may discover a custom in the game or demonstrate that they already know it through a deterministic, spelling-free recognition challenge.
- Support data-driven attemptable puzzles with voluntary staged hints. A first unsuccessful attempt records progress but offers no hint; later visits may offer a player-chosen sequence of authored hints. The runtime must remain deterministic and must not punish a player for requesting help.
- Keep gated actions visible when their conditions are unmet. A content-owned `blockedHint` gives the player an in-world clue without revealing the hidden machine requirement; the disabled action cannot be selected.
- Use responsive layout, readable font sizing, reduced-motion support, screen-reader labels, and keyboard focus.
- Use a dedicated splash screen for the title, original-style creator credit, and one named title image only—no story text, choices, status, or footer controls. Gameplay screens must not repeat the large title masthead. The splash is shown on every page load and restart for **3 seconds**, then automatically opens the introduction screen. Its duration and title image are package configuration; Demon currently uses `games/demon/assets/scenes/retro/gates.png`.
- The introduction screen contains the opening premise and exactly one **Continue the adventure** choice. It then starts a new game at City Gates or resumes the saved game when one exists.
- The status strip and footer controls are one compact persistent row anchored to the bottom of the game viewport. It shows gold, health, and held inventory, followed by compact choices, Book of Old Customs, restart, and street-map controls. It must stay visible and must never drift below the active screen. Do not display a redundant input hint.
- The game occupies one locked, non-scrollable viewport. There must be no document-level vertical scrolling; scenes must be authored and laid out to fit.
- On a typical laptop viewport (minimum target: 1280×720), keep an active gameplay screen—including scene art, narrative, choices, status, and controls—within one viewport. Use a two-column composition: 16:10 scene art on the left, description on the right, choices beneath the description, and the compact status/footer controls below.
- On modern-phone portrait screens, use **iPhone 14 Pro portrait (393×852 CSS pixels)** as the baseline. The scene art is a full-width, un-cropped 16:10 visual header anchored to the top, with no separate gameplay masthead. The location and narrative always remain in a distinct panel beneath the image. The bottom of that panel shows a preview of the first available choice, suffixed **(+ more)** when further choices exist; this preview opens the full choice drawer but does not take the displayed action. The full list slides up from above the footer over the lower story panel, while the image and story remain in place behind it. The footer becomes **Read story** while open and is the control for closing the drawer. Keep real choices at least 44 CSS pixels high for comfortable touch input. The anchored status/footer remains visible at the bottom.
- Fixed-screen content budget: a normal mobile gameplay scene should use no more than two short narrative paragraphs and four choices. A scene requiring more should be split into a follow-on scene or use a short deliberate “continue” choice; it must not introduce scrolling or clip essential controls. Narrative is intentionally replaced, never partly obscured, while the choice drawer is open.
- Demon’s live location scenes use 320×200 PNGs, principally in `games/demon/assets/scenes/retro/`, with earlier low-street and harbour images retained in use from `old/`. Superseded scene versions are preserved in `old/`. These are fictional interpretations, not exact depictions of real places. Character likenesses await a decision about image-service handling of private photographs.

## 4. Engine model

The engine is a finite state machine driven by content.

```text
Game state = current page + flags + inventory + gold + health + known customs + puzzle attempts + hints seen + history
page = stable story location/beat + ordered state-selected variants
variant = art + narrative + available choices for the matching state
choice = visibility rules + requirements + effects + destination/outcome
```

At every turn the engine will:

1. Select the applicable page variant for the current page and state.
2. Render its text, scene art, status, and choices.
3. Reject unavailable input safely and explain why.
4. Apply the selected choice's effects atomically.
5. Persist the resulting state locally.

Each game package owns story text, pages, variants, choices, requirements, effects, items, endings, map graph, scene-art references, title, credits, save namespace, and interface wording. The engine owns only generic rules, rendering, input, persistence, and validation. Most gates are requirements on choices rather than page entry, so a player can reach a place, see the problem, attempt it, and receive clues before returning with a solution. Story changes do not require engine changes. See `docs/engine-package-spec.md` and `docs/content-format.md`. Character creative continuity remains authoring material in `docs/character-bible.md` until gameplay needs a runtime field.

The Old Customs and puzzle extension follows the same separation. The engine will understand generic custom records, learned-custom requirements, puzzle attempts, and staged hints; content will define all sayings, accepted completions, characters, clues, outcomes, and routes. See `docs/old-customs-puzzle-spec.md`.

## 5. Current repository shape

```text
content/
  packages.json       Package registry and default selection
games/
  <package>/
    manifest.json     Identity, start sequence, labels, save key, asset list
    game.json          Pages, state, choices, effects, items, knowledge, puzzles
    map.json           World topology, locks, entry pages, marker positions
    assets/            Package-owned art
      reference_assets/  Demon-only private source and character references
docs/                Engine specs and authoring material (not runtime)
scripts/             Standalone package validation checks
game.js              Generic game engine and browser UI logic
index.html           Generic browser shell
styles.css           Generic responsive EGA presentation
```

## 6. Acceptance criteria for the first playable slice

- The game runs locally after one documented install command.
- A player can start at City Gates with 100 gold and a sword.
- Number keys and buttons select the same choices.
- At least two map locations, one NPC, one collectible, one blocked route, and one failure/restart path work.
- Refreshing the page restores the current game.
- A built copy works after its first load with the network disabled.
- Automated validation fails for broken destinations, duplicated choice IDs, unknown items, impossible requirements, and a location with no viable route.

## 7. Release path

1. Develop and test locally.
2. Publish the generated static files to a static host with HTTPS.
3. Test installation and offline play on an iPhone/Android device and a desktop browser.
4. Share the URL.
5. Only consider App Store/Google Play packaging after the web version has players; that adds developer accounts, store review, and maintenance without improving the core game.
