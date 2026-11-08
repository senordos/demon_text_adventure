# Demon — story bible

## Purpose

This document holds the enduring story logic behind individual screens: what the player is trying to achieve, why each major obstacle exists, and how character anchors, maxims, items, and locations contribute to the route. The visual route map is generated in [the story map](story-map.md); named-character continuity lives in [the character bible](character-bible.md).

The story bible is an authoring artifact, not game code. It should remain clear enough to discuss and alter without touching screen prose or JavaScript.

## Canonical premise

The Princess of Gaalway has been kidnapped by Mario Puzo. The King gives the player one hundred gold pieces and a sword, then sends them into Gaalway to rescue her. The sword is a useful comic adventure item; Old Customs are cultural knowledge used for practical and social obstacles, not sword-duel replies.

## Current playable chapter

The current package has a playable route through the rescue sequence:

1. The player leaves the City Gates and may explore Low Street, Market Street, or Harbour Street.
2. Market Street supplies the Gatekeeper's advice, a brass key blank, and the route to Wigan Street.
3. Claire's missing legal file can be recovered from Harbour Street. Returning it earns legal authorisation for the brass exchange.
4. On East Street, applying `many hands make light work` to a runaway delivery cart earns a rubbing of the lock pattern.
5. Christian at Señor Dos' Garage uses the brass key blank and rubbing to cut the specific Heath Lane key.
6. The Heath Lane gate visibly remains a blocked opportunity until the newly cut key is held.
7. 10 Heath Lane contains the rescue sequence; `a trouble shared is a trouble halved` is the intended final solution.

The current narrative reference is [the story map](story-map.md). The physical navigation graph is `games/demon/map.json`, not this document.

## Future story structure

The complete game should be a chain of understandable needs, with optional exploration and comic failures around it:

```text
Find the route to the Princess
  → learn why Puzo's defences cannot simply be crossed
  → obtain legal authority or the correct interpretation of a restriction
  → solve a practical mechanical obstacle
  → learn and apply required maxims
  → reach the final defence and rescue the Princess
```

Claire and Christian are implemented story anchors. Claire makes legal authority available after the player recovers her file; Christian resolves the mechanical key problem only after the player brings the brass key blank and lock-pattern rubbing. The player still assembles the solution; no character should solve the game on their behalf.

## Backbone rules

- Every mandatory checkpoint must state what it requires and where each requirement can be learned, found, traded for, made, or earned.
- Every required item and maxim must be obtainable before it is demanded.
- A clue should point to the next useful place or person; it should not merely restate the current problem.
- Optional branches can grant shortcuts, comic scenes, alternate solutions, or richer character context, but must rejoin the main route cleanly.
- A wrong choice may cost health, time, dignity, or position, but must lead to a recoverable state or an explicit comic failure/restart.
- Character contributions are bounded: advice, authority, object, service, maxim, or witness information. This preserves the player's role as problem solver.
- Old Customs should reward prior learning rather than general-knowledge guessing. See [the Old Customs puzzle specification](old-customs-puzzle-spec.md).

## Authoring sequence

1. Add or revise a node and its edges in `docs/story-map.md` or the adventure design book.
2. Inspect the Mermaid view for missing routes or circular dependencies, then verify physical travel separately in `games/demon/map.json`.
3. Record the story reason, character anchor, and any maxim/item dependency here and in the character bible.
4. Implement or revise the corresponding screens in `games/demon/game.json`.
5. Play the route from a clean save and test at least one wrong-but-plausible route.
