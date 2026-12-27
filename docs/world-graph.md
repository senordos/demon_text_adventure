# Low Town street graph

`games/demon/map.json` is the canonical, runtime interpretation of the original hand-drawn city map. The game loads it through the Demon package and validates that every street connection is reciprocal. This document is a readable companion only; edit the package JSON map file when correcting a connection.

```mermaid
flowchart TB
  HS[High Street] --- AS[Andy Street]
  HS --- WS[Wigan Street]
  HL[Heath Lane] --- WS
  HL --- CS[Christian Street]
  AS --- WEST[West Street]
  AS --- AA[Acton Avenue]
  WS --- WEST
  WS --- EAST[East Street]
  CS --- EAST
  WEST --- AA[Acton Avenue]
  WEST --- MS[Market Street]
  EAST --- MS
  WS --- MS
  EAST --- MR[Manchester Road]
  AA --- LOW[Low Street]
  LOW --- GATES[City Gates]
  MS --- GATES
  HAR[Harbour Street] --- GATES
  MR --- HAR
```

## Street placement

| Street | Orientation | Map position |
| --- | --- | --- |
| High Street | Horizontal | Upper-left |
| Heath Lane | Horizontal | Upper-right |
| Andy Street | Vertical | Upper-left |
| Wigan Street | Vertical | Upper-centre |
| Christian Street | Vertical | Upper-right |
| West Street | Horizontal | Centre-left |
| East Street | Horizontal | Centre-right |
| Acton Avenue | Vertical | Bottom-left |
| Market Street | Vertical | Bottom-centre |
| Manchester Road | Vertical | Bottom-right |
| Low Street | Horizontal | Lower-left |
| Harbour Street | Horizontal | Lower-right |
| City Gates | Landmark/entrance | Lower centre |

## Route examples

- City Gates → Low Street
- City Gates → Market Street
- City Gates → Harbour Street
- Low Street → Acton Avenue
- Acton Avenue → Andy Street, West Street, or Low Street
- High Street → Wigan Street → East Street
- City Gates → Market Street → Harbour Street

These are explicit navigation checks in the live map graph.

## What is tested

`games/demon/navigation-expectations.json` is an independent authoring expectation for the approved street adjacency. The package test runs the same pure navigation generator used by the browser for every location, then compares its destinations with that expectation. It also checks reciprocal links, entry-page location identity, locks before and after their requirements are met, and declared interiors.

The illustrated SVG map is package artwork rather than generated geometry. Its labels and street strokes cannot yet be mechanically compared with the JSON topology, so changes to its visual road layout require a deliberate human check against the expectation file. The runtime menu itself is generated solely from `map.json`.

## Places and interiors

`map.json` may declare a location's `places` with a stable ID, label, page, and visibility policy. Demon currently declares Claire's chambers on Wigan Street and Señor Dos' Garage on Christian Street. Their scene-specific availability is still owned by page choices and conditions in `game.json`; the declaration prevents an interior from becoming an undocumented, implicit route.
