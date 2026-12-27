# Old Customs, puzzles, and hints

## Purpose

**Old Customs** are the game's language-and-knowledge puzzle system. They are English, northern, local, or family sayings whose practical meaning matters in the world of *Demon*. They are not insults, sword-fight responses, magic passwords, or a spelling test.

The player may use the sword for ordinary physical adventure. Old Customs instead help them recognise the right social or practical action at a puzzle gateway.

## Two distinct models

### Player model: the Book of Old Customs

The player has a persistent in-game Book of Old Customs. It records a custom after the game teaches it or after the player demonstrates that they already know it at a relevant puzzle. Once recorded, a custom can be selected directly in later situations; the player is never asked to prove it again.

### Author model: the adventure graph

Designers plan the game as pages (nodes) and choices (edges). A gateway records its purpose, visible clue, normal teaching route, optional knowledge shortcut, hints, and success outcome. The graph is separate from the player's changing saved state.

## Player experience

At a gateway the player has two fair routes:

1. **Explore and learn.** They follow clues, speak to characters, or inspect the world until the game teaches the appropriate custom.
2. **Demonstrate existing knowledge.** They choose a voluntary “try a custom I know” action. The game presents a short, deterministic recognition challenge. A correct answer succeeds immediately and records that custom in the Book.

Recognition must not depend on spelling, punctuation, typing speed, external knowledge of exact wording, AI interpretation, or chance. The initial interface is a fixed set of authored phrase-completion options. A future word-tile or short-input interface is allowed only if it preserves the same deterministic answer set.

Common sayings may be recognised before the game teaches them. Less familiar local or family sayings should have a clear in-world teaching route. The game must never assume what a real-life player knows.

## Puzzle attempts and voluntary hints

An important gateway is an **attemptable puzzle**, not merely a permanently disabled choice.

- On the first unsuccessful attempt, show the authored failure response and record the attempt. Do not offer a hint yet.
- On a later visit, make **Ask for a hint** available. The player chooses whether to use it.
- Each request reveals the next authored hint in order.
- Hints are free initially. They should assist a stuck player, never punish one.
- The default sequence has three levels: a gentle nudge, a direction towards the relevant person/place/idea, then a strong route hint.
- A correct answer can solve the puzzle at any time; taking a hint never makes the intended solution invalid.

Hints are deterministic content. The engine stores only attempt counts and hint levels already seen.

## Worked example: Heath Lane lock

The lock is an attemptable puzzle.

1. The player tries to align an unsuitable key. It fails and records the first attempt; no hint appears.
2. On a return visit, they may ask for a hint: “Someone on Christian Street makes a living from things with teeth.”
3. On a further voluntary request: “At Señor Dos' Garage, ask Christian about the lock's alignment. He will want something to copy.”
4. Final strong hint: “Andy can press his spare key into soap to record the pattern. Christian can use that impression with your sword.”

The normal solution remains: obtain soap, help Andy and use it to record the lock pattern, then ask Christian to make the correctly cut key from that impression and the starting sword. A future Old Custom puzzle follows the same pattern, but its successful condition is knowledge rather than an item.

## Generic engine contract

The engine supports generic records only. It must not contain Demon-specific sayings, characters, items, routes, or jokes.

```text
custom catalogue    = stable custom IDs, wording, meaning, and accepted answers
player state        = known custom IDs + puzzle attempt counts + hints seen
puzzle definition   = attempts, optional custom challenge, hints, success/failure effects
choice/gateway      = requirements, visible clue, destination, and effects
```

Required generic capabilities:

- validate custom IDs and puzzle IDs;
- persist `knownCustoms`, `puzzleAttempts`, and `hintsSeen` in saves;
- teach a custom through a generic effect;
- check learned-custom requirements;
- present a deterministic authored recognition challenge;
- record a failed puzzle attempt without dead-ending the player;
- reveal the next voluntary authored hint only after a failed attempt;
- allow content to set any success, failure, reward, or route outcome.

## Authoring checklist

Before implementing a puzzle, its story-graph entry must answer:

1. What does this gateway protect, and why?
2. What can the player see or infer before trying it?
3. What happens on the first failed attempt?
4. Where can the intended knowledge, item, or clue be obtained?
5. Can pre-existing player knowledge provide a fair shortcut?
6. What are the three voluntary hints?
7. What state changes after success?
8. Can the player still reach an ending from every failure state?
