# Page Adventure engine and game-package specification

## The three layers

1. **Engine** — `game.js`, `index.html`, and `styles.css`. This is deterministic browser software. Given the same package, initial state, and player choices, it produces the same result. It has no AI, remote story generation, or Demon-specific rules at runtime.
2. **Game package** — a directory under `games/<id>/`. It contains the executable game data, map graph, presentation configuration, and the assets referenced by that game. It is hand-editable JSON and ordinary image/SVG files.
3. **Authoring material** — the documents in `docs/` and future plot plans. These guide a person or an AI when changing a package. They are never loaded by the engine and changing them never changes play.

## Selecting a package

`content/packages.json` is a small registry. It names a default package and maps a URL-safe ID to its manifest. The browser uses `?game=<id>` to choose a non-default package. For example, `?game=wayfinder` starts the included independent sample adventure.

## Manifest format (version 1)

Every package has `manifest.json`:

```json
{
  "formatVersion": 1,
  "id": "example",
  "engine": { "id": "page-adventure", "minimumVersion": 1 },
  "content": { "game": "game.json", "world": "map.json" },
  "assets": { "root": "assets", "required": ["assets/title.svg"] },
  "start": { "splashPage": "title", "introductionPage": "intro", "restartPage": "title" },
  "save": { "key": "example-v1" },
  "presentation": { "documentTitle": "Example", "splash": {}, "labels": {}, "map": {} }
}
```

The manifest is deliberately where a game owns its title, credits, interface wording, splash/start pages, persistence namespace, map artwork, and required assets. None of those are hard-coded into the engine.

## Executable files

- `game.json`: items, player start state, knowledge, puzzles, pages, variants, effects, conditions, prose, and art references.
- `map.json`: named map nodes, reciprocal exits, optional locks, arrival pages, and marker coordinates. This is the only authority for street travel.
- `assets/`: all package artwork. Art paths in `game.json` are relative to the package directory.

Pages are story units. A variant changes art/text/choices according to state. Most obstacles are conditions on choices, so the player can reach and inspect a blockage. Map travel is generated from `map.json`; a locked exit remains visible with its authored clue.

Story choices may change pages within the same map location (for an interior, conversation, or result). Cross-location travel must be represented by the map graph; the runtime suppresses an ordinary story link that tries to present cross-location travel. New engine mechanics should only be added when a package cannot express the desired rule using pages, variants, conditions, effects, knowledge, puzzles, hints, and map edges.

Locations can also declare `places`: explicit interior records with an ID, label, page, and visibility policy. A package’s scene conditions decide whether a place is currently offered; the map declaration records that it exists and ties its page to the correct street.

## Validation

Run these from the project root:

```sh
node scripts/validate-package.mjs demon
node scripts/validate-package.mjs wayfinder
node scripts/test-packages.mjs
```

The standalone validator reports malformed manifests, absent assets, bad page/item/knowledge/puzzle references, unsupported requirement fields, invalid map entry pages and interiors, and non-reciprocal map edges. The browser performs the equivalent runtime validation before rendering. Package-specific expectations may additionally test generated menus against an independently maintained topology fixture.
