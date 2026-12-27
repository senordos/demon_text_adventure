# Authoring workflow

The package is the executable game. The documents are the design conversation around it.

## Human-only workflow

1. Copy an existing directory in `games/` and give its manifest a new `id`, save key, title, and asset list.
2. Add the package ID and manifest path to `content/packages.json`.
3. Edit `game.json` for pages, choices, items, state rules, and prose; edit `map.json` once for all travel relationships.
4. Put every referenced image in that package’s `assets/` directory.
5. Run `node scripts/validate-package.mjs <id>`, then play from `?game=<id>&reset=1`.

No AI is needed for any of these steps. A package is intentionally plain JSON plus assets.

## AI-assisted workflow

Use the story bible, character bible, adventure design book, and story map as creative briefs. Agree the intended route and gates first. Then make the concrete package changes, run validation, and play a clean walkthrough. The AI may help draft prose or art direction, but only saved package files affect the runtime game.

## Planning versus execution

Keep creative intent in the authoring documents: why a character helps, the tone of a scene, intended puzzles, alternate routes, and the ideal ending. Copy only the rules required for play into the package: page text, choice conditions, effects, and map edges. This prevents a speculative story idea from accidentally becoming game logic.
