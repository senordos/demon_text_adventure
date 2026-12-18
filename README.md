# Demon and the Page Adventure engine

The modern return of the original **Demon: The Ultimate Text Adventure**, conceived by Christian Timms and Andrew Davies.

The surviving manual and city map are retained locally as private authoring references. They inform this small, funny, deterministic, choice-driven adventure about rescuing the Princess of Gaalway from the evil Mario Puzo, but are deliberately excluded from the public game release.

## Project guide

- [Technical specification](docs/technical-spec.md) — platform, engine, accessibility, offline play, and release plan.
- [Content specification](docs/content-spec.md) — canon, tone, story structure, world rules, and authoring workflow.
- [Package registry](content/packages.json) — chooses the default package and exposes optional packages by URL.
- [Demon package](games/demon/manifest.json) — the current executable Demon adventure, including its game data, map graph, presentation, and art.
- [Wayfinder package](games/wayfinder/manifest.json) — a deliberately tiny, independent second adventure proving package interchangeability.
- [Content format](docs/content-format.md) — how to edit a game definition without changing the runtime engine.
- [Old Customs, puzzles, and hints](docs/old-customs-puzzle-spec.md) — the planned learned-sayings, puzzle-attempt, and player-chosen hint system.
- [Character bible](docs/character-bible.md) — named-character profiles, story anchors, and the path from profiles to scenes.
- [Story bible](docs/story-bible.md) — lore, plot backbone, and authoring rules for the full adventure.
- [Story map](docs/story-map.md) — Mermaid view of the current playable route and checkpoints.
- [Adventure design book](docs/adventure-design-book.md) — editable labelled page plans, links, gates, and backwards-design notes for future story sections.
- [Source inventory](docs/source-inventory.md) — what was recovered from each original asset.

## Try the first prototype

The project includes a small, dependency-free playable style prototype. From this folder, run:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Choose options by clicking or pressing their number keys. Progress is saved in the browser; use **Start again** to reset it.

To start from the beginning in a browser that has saved an older adventure, open [http://localhost:8000/?reset=1](http://localhost:8000/?reset=1). This clears only Demon’s saved progress, then removes the reset instruction from the address bar. Try the independent sample package at [http://localhost:8000/?game=wayfinder&reset=1](http://localhost:8000/?game=wayfinder&reset=1).

The current build is a deliberately short vertical slice: City Gates, Low Street, the Market, comic characters, items, blocked routes, and a rescue sequence. Demon’s location illustrations use the earlier 320×200 retro game-art style. Earlier scene versions are retained in `games/demon/assets/scenes/old/`.

`game.js` is a generic deterministic runtime. It loads a selected game package, renders pages, applies generic state effects, validates its data, and saves progress in that package's own namespace. It contains no Demon story text, routes, item names, artwork paths, title, credits, map drawing, or map coordinates. See [the package specification](docs/engine-package-spec.md) and [authoring workflow](docs/authoring-workflow.md).

Every launch and restart begins with the package-configured title splash. Demon’s current splash lasts three seconds, then opens the one-choice introduction screen. The splash duration is configured in [`games/demon/game.json`](games/demon/game.json).
