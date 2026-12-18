# Text-adventure content format

`games/<package-id>/game.json` is a complete game definition. It is intentionally data-only: no JavaScript functions, game-specific rules, or HTML are allowed in it. The generic runtime in `game.js` loads the selected package manifest, then this file and its `map.json` companion. See [the package specification](engine-package-spec.md).

## Top-level sections

| Section | Purpose |
| --- | --- |
| `meta` | Package-local metadata such as splash duration. Title and save namespace live in the manifest. |
| `playerStart` | Initial page, gold, health, inventory item IDs, optional `heldItem` ID, known customs, flags, and puzzle state. A held item must be in the inventory. |
| `items` | Item catalogue. Each item has a stable ID, display name, and description. |
| `customs` | Catalogue of learnable Old Customs, each with canonical wording and a deterministic completion. |
| `puzzles` | Catalogue of generic attemptable-puzzle records and their authored hint trails. |
| `pages` | Every playable story page, keyed by a stable ID. |

## Pages, variants, and choices

Each page has a `location` and one or more `variants`. A variant owns its `art`, `text`, and `choices` array. The engine selects the first variant whose optional `when` requirements are met; place the ordinary fallback variant last. A page can optionally declare `worldLocation` when an interior, such as Claire's chambers, should use its parent street for map navigation.

Set a page's `mapExits` to `false` to suppress automatically generated street-travel choices while retaining its map marker. Provide an authored route back to a page where travel is available.

For games with a map, keep the graph in the package’s `map.json`. The engine loads it beside the game definition. A page uses its normal location name or optional `worldLocation` to identify the matching street. Pages without a matching street, such as the splash screen, hide the marker. Map travel is generated only from this graph.

## Street navigation

The map file's `locations` catalogue turns a street graph into reusable navigation. Each location declares a display `name`, its `entryPage`, map `position`, and an `exits` list. An exit can be a destination ID or an object with `to`, `requires`, and `blockedHint`. The engine appends these walking choices to the page menu automatically and avoids duplicates where a story choice already reaches the same street. Every edge must be reciprocal; the engine rejects a map with an accidental one-way street.

```json
"wigan-street": {
  "name": "Wigan Street",
  "entryPage": "wigan-counter",
  "position": { "x": 300, "y": 110 },
  "exits": [
    "high-street",
    {
      "to": "heath-lane",
      "requires": { "items": ["heath-lane-key"] },
      "blockedHint": "A little gate needs a very particular key."
    }
  ]
}
```

Locked walking routes remain visible as, for example, `Go to Heath Lane (locked)`, followed by the authored clue. The requirement itself is never named by the interface.

This is how one page can show different art, narrative, and options as the story changes. For example, Señor Dos' Garage has separate variants before Christian can help, while he studies the key materials, and after he has made the key.

A page may also have `onEnter`, a list of generic effects applied whenever the player arrives. Use this only for idempotent effects, such as teaching an Old Custom; use a choice effect for a one-time story reward.

Each choice has a visible `label` and a destination page ID. `@resume` is the only reserved destination; it continues from the saved game after the introduction. A choice can also have `requires`, `showWhen`, and `effects`.

Use `requires` for a visible but unavailable action: the engine displays the authored `blockedHint` without naming the hidden requirement. Use `showWhen` only for an action that should not exist yet, such as the voluntary hint option before a first failed puzzle attempt.

```json
{
  "label": "Use the brass key",
  "destination": "heath-lane",
  "requires": { "items": ["heath-lane-key"] },
  "effects": [{ "type": "set-flag", "flag": "heath-gate-open", "value": true }]
}
```

When a choice has `requires`, keep the route visible to the player by adding a `blockedHint`. The engine disables it and displays the hint without naming the requirement. This is how an adventure gate remains discoverable without giving away its answer.

```json
{
  "label": "Open the Heath Lane gate",
  "destination": "heath-lane",
  "requires": { "items": ["heath-lane-key"] },
  "blockedHint": "The tiny lock seems to be waiting for a more exact answer."
}
```

## Supported requirements

- `items`: every named item must be carried in inventory; it need not be the item currently in the player's hands.
- `itemsAbsent`: none of the named items may be carried.
- `heldItem`: the named item must be in the player's hands; `heldItemNotIn` lists items that must not be in their hands. Use these only where the choice genuinely depends on the selected item.
- `customs`: every named Old Custom must be recorded in the Book of Old Customs.
- `flags`: every `{ "flag": "name", "value": true }` check must match.
- `flagsAbsent`: every named flag must be absent. This is useful for one-time checklist actions.
- `puzzles`: each puzzle can require a minimum number of `attemptsAtLeast` or `hintsSeenAtLeast`.
- `goldAtLeast`: player gold must meet the minimum.
- `healthAtLeast`: player health must meet the minimum.

## Supported effects

| Effect type | Required fields | Result |
| --- | --- | --- |
| `add-item` | `item` | Adds the item once. |
| `remove-item` | `item` | Removes the item if held. |
| `change-gold` | `amount` | Adds or subtracts gold. |
| `change-health` | `amount` | Adds or subtracts health, never below zero. |
| `set-flag` | `flag`, `value` | Stores a named story fact. |
| `learn-custom` | `custom` | Adds an Old Custom to the player's Book once. |

## Editing rules

1. Keep page, item, custom, and puzzle IDs lowercase and hyphenated.
2. Every destination must name an existing page.
3. Every item, custom, and puzzle referenced by a requirement or effect must exist in its catalogue.
4. JSON requires double quotes and no trailing commas.
5. Test through a local web server after an edit; direct `file://` opening cannot load JSON content safely.

The browser validates the most important links when it starts and displays an error instead of silently running a broken adventure.

## Old Customs and attemptable puzzles

An Old Custom record has a stable ID, canonical phrase, opening, deterministic completion, and practical meaning. A `custom-challenge` choice shows fixed, authored completion options. Correct recognition teaches the custom and follows its destination; an incorrect recognition remains a recoverable failure.

An `attempt` choice records a failed attempt against a named puzzle and displays its authored failure text. A `hint` choice reveals the next authored hint and is normally hidden with `showWhen` until at least one failed attempt has occurred.

## Boss exchanges

A page may define a `boss` with an `id`, a display `name`, and a positive `maxHealth`. A `boss-response` choice has a boolean `correct` value. A correct response removes one health point and applies optional effects; an incorrect response restores one point up to the maximum and increases the visible strength count. Boss state is saved, so an encounter can be safely resumed.

This belongs in content rather than `game.js`: the engine only recognises generic pages, variants, choices, customs, puzzles, requirements, effects, and hint levels. Demon-specific sayings, characters, jokes, clues, art, and routes remain data. See [the Old Customs, puzzles, and hints specification](old-customs-puzzle-spec.md) for the player-facing and authoring rules.
