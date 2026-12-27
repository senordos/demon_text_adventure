# Demon — current playable route (authoring reference)

This is an authoring reference, not runtime data. The executable pages are in [`games/demon/game.json`](../games/demon/game.json); street travel is exclusively in [`games/demon/map.json`](../games/demon/map.json).

```mermaid
flowchart TD
  intro([King's request]) --> gates[City Gates]
  gates --> sword[Sword]
  gates --> market[Market Street: soap]
  gates --> acton[Acton house: tennis racquet]
  acton --> mark[Mark: Dutch wooden clog]
  mark --> andy[Andy: lock-pattern impression]
  market --> andy
  sword --> garage[Señor Dos' Garage]
  andy --> garage
  garage --> key[Heath Lane key]
  key --> heath[Heath Lane]
  heath --> ten[10 Heath Lane]
  ten --> rescue([Princess rescued])
```

## Current truth

- Claire is implemented: the player can meet her on Wigan Street, recover her missing file from the rugby ground, and gain her help and the rescue-plan sayings.
- Christian is implemented at Señor Dos' Garage: the starting sword plus Andy's soap lock-pattern impression produce the Heath Lane key.
- The street map is not represented by arrows above. It is a separate physical topology in `games/demon/map.json`; it controls every travel option and lock.
- The final rescue content exists in the package. `a trouble shared is a trouble halved` is the intended cooperative ending knowledge.

When planning a new branch, add it here or in the adventure design book first, then add the actual page/choice/effect data to the package and validate a clean walkthrough.
