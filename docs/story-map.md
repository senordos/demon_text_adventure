# Demon — current playable route (authoring reference)

This is an authoring reference, not runtime data. The executable pages are in [`games/demon/game.json`](../games/demon/game.json); street travel is exclusively in [`games/demon/map.json`](../games/demon/map.json).

```mermaid
flowchart TD
  intro([King's request]) --> gates[City Gates]
  gates --> market[Market Street]
  market --> gatekeeper[Gatekeeper: learn shy bairns]
  market --> wigan[Wigan Street Council]
  wigan --> claire[Claire's chambers]
  claire --> harbour[Harbour Street]
  harbour --> file[Recover Claire's file]
  file --> claire
  claire --> authorisation[Legal authorisation]
  authorisation --> merchant[Brass merchant: key blank]
  merchant --> east[East Street cart]
  east --> rubbing[Lock-pattern rubbing]
  rubbing --> garage[Señor Dos' Garage]
  garage --> key[Heath Lane key]
  key --> heath[Heath Lane]
  heath --> ten[10 Heath Lane]
  ten --> rescue([Princess rescued])
```

## Current truth

- Claire is implemented: the player can meet her on Wigan Street, recover her missing file from Harbour Street, and obtain legal authorisation.
- Christian is implemented at Señor Dos' Garage: a brass key blank plus the East Street rubbing produce the Heath Lane key.
- The street map is not represented by arrows above. It is a separate physical topology in `games/demon/map.json`; it controls every travel option and lock.
- The final rescue content exists in the package. `a trouble shared is a trouble halved` is the intended cooperative ending knowledge.

When planning a new branch, add it here or in the adventure design book first, then add the actual page/choice/effect data to the package and validate a clean walkthrough.
