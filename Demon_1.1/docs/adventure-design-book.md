# Demon — adventure design book

## Purpose and status

This is the working design book for *Demon*. It is where the story is planned as labelled, linked pages before those pages are written as playable screens. It is deliberately separate from the current game definition: changing this file does **not** alter the game, its save data, or the Azure release.

Use it to work backwards from major moments, identify what a player must learn or earn, and expose missing routes before committing to prose, art, or code.

## How to use a page card

Each planned page has:

- a stable page ID and working title;
- its story purpose and what the player sees;
- the state or relationships needed to enter it;
- available choices and their outcomes;
- the pages it can lead to;
- open design questions, marked **To decide**.

A page can be revisited. Therefore the design is a directed graph rather than a strict family tree: a page may have several incoming links, optional routes, or a loop after a failed attempt.

## Initial Old Customs shortlist

These five are the initial working set for the game. They are not yet wired into the playable content. Each is selected because it suggests a clear player action rather than merely supplying colourful dialogue.

| ID | Old Custom | Practical meaning in play | First likely use |
| --- | --- | --- | --- |
| `many-hands-make-light-work` | **Many hands make light work.** | Offer practical help when a task is too large for one person. | Help a character shift, repair, or lift an obstacle. |
| `shy-bairns-get-nowt` | **Shy bairns get nowt.** | Ask plainly for the help or information you need. | Persuade a reluctant character to offer a clue, service, or item. |
| `you-dont-get-owt-for-nowt` | **You don't get owt for nowt.** | A favour needs a fair return; look for a useful exchange. | Complete a small task before someone provides access or an item. |
| `where-theres-muck-theres-brass` | **Where there's muck, there's brass.** | Valuable things may be found through unglamorous work or in an overlooked dirty place. | Investigate a messy, unpopular, or embarrassing route for a useful reward. |
| `a-trouble-shared-is-a-trouble-halved` | **A trouble shared is a trouble halved.** | Divide a large problem into practical roles and ask trusted people to help. | The 10 Heath Lane rescue finale. |

The first and final sayings are broadly familiar English sayings. The middle three carry the intended northern voice through **bairns**, **owt/nowt**, and **brass**. For each future custom, record the speaker or source, its normal teaching route, optional recognition shortcut, first puzzle, and voluntary hints before adding it to playable content.

## Implemented critical path — City Gates to 10 Heath Lane

This section reflects the playable package. The key route uses the starting sword and Andy's soap lock-pattern impression; there is no brass-blank route.

```mermaid
flowchart TD
  king[City Gates: sword] --> christian[Señor Dos' Garage]
  market[Market Street: soap] --> andy[Andy: lock-pattern impression]
  acton[Acton house: tennis racquet] --> mark[Mark: Dutch wooden clog]
  mark --> andy
  andy --> christian
  christian --> key[Heath Lane key]
  key --> heath[Heath Lane]
  heath --> ten[10 Heath Lane]
```

### Path at a glance

| Step | Place and story beat | State gained or changed | Leads to |
| --- | --- | --- | --- |
| 1 | **City Gates.** King Herbie begins the rescue and gives the player the sword and 100 gold. | `sword` | Market Street and the wider town |
| 2 | **Acton house and Mark's green.** Take Mark's tennis racquet, use it to reach him, and trade it for the Dutch wooden clog. | `dutch-wooden-clog`; `mark-helped`; **A bird in the hand is worth two in the bush** | Andy Street |
| 3 | **Andy Street.** Use the clog to level Andy's snooker table. | `andy-helped` | Andy's key impression |
| 4 | **Market Street and Andy Street.** Buy soap, then offer it to Andy so he can press his spare key into it. | `lock-pattern-rubbing` | Señor Dos' Garage |
| 5 | **Señor Dos' Garage.** Christian melts the starting sword and uses the soap impression to make the key. | `heath-lane-key`; `christian-goodwill` | Heath Lane gate |
| 6 | **Heath Lane gate.** Use the correctly cut key. | Heath Lane opened | 10 Heath Lane |

- The sword, soap, Dutch wooden clog, and tennis racquet are recoverable or can be reacquired where the playable game permits; no wrong choice should make the story unwinnable.
- The Heath Lane lock supports attempt-counted, voluntary hints as defined in the Old Customs specification.
- Update this reference when the executable package changes; `games/demon/game.json` remains authoritative.

## Planned finale seed — 10 Heath Lane

This is the first worked sequence. It is a future story target, not part of the playable chapter yet. The core Old Custom is **“A trouble shared is a trouble halved.”** Its meaning is a plan: divide a rescue between people the player has helped and therefore earned the trust of.

```mermaid
flowchart TD
  A[TH-01: Outside 10 Heath Lane] -->|Force the door| A
  A -->|Speak through letterbox| B[TH-01A: Princess's clue]
  B --> A
  A -->|Read Puzo's notice| C[TH-01B: Notice examined]
  C --> A
  A -->|Apply A trouble shared is a trouble halved| D[TH-02: Divide the trouble]

  D -->|Christian: align ironwork<br/>requires his goodwill| E[Ironwork ready]
  D -->|Claire: challenge notice<br/>requires her goodwill| F[Notice defeated]
  D -->|Player: distract guards| G[Guards occupied]
  D -->|Princess: release inside latch| H[Inner latch ready]

  E --> I[TH-03: Rescue at the front door]
  F --> I
  G --> I
  H --> I
  I --> J[TH-04: The Princess is rescued — win]
```

### TH-01 — Outside 10 Heath Lane

**Story purpose:** Establish the final problem. Mario Puzo has turned one front door into a needlessly elaborate rescue operation. The player can see that the problem cannot sensibly be solved by one person.

**Player sees:** A tall, ridiculous townhouse; a jammed iron mechanism; a legal-looking warning notice; guards; and the Princess at the letterbox.

**Entry requirements:** Reach 10 Heath Lane. **To decide:** the complete route from Heath Lane to Number 10.

**Choices:**

1. **Force the front door with the sword.** The attempt fails amusingly and returns to TH-01. This becomes an attemptable puzzle, so a voluntary hint path can appear after the first failure.
2. **Speak to the Princess through the letterbox.** Go to TH-01A; she explains that several things need doing at once.
3. **Read Puzo's warning notice.** Go to TH-01B; it establishes that Puzo expects one lone rescuer.
4. **Try an Old Custom you know.** The player may recognise or learn the plan “A trouble shared is a trouble halved.” A correct use goes to TH-02.
5. **Leave and prepare further.** Return to the preceding area.

**Hints after a failed forced-entry attempt:**

1. “The door is not merely locked. It is waiting for one person to attempt everything.”
2. “The people you have helped may be able to solve the parts you cannot.”
3. “This is a trouble best shared.”

### TH-01A — The Princess's clue

**Story purpose:** Give the Princess agency and clarify the multi-part nature of the rescue.

**Player sees:** The Princess explains that the mechanism must be held, the notice challenged, and the guards distracted before she can reach the inner latch.

**Choices:**

1. Return to the doorstep.
2. Ask what she can do from inside. She confirms she can release the latch once the other work is complete.

**Link:** Returns to TH-01 with the inner-latch clue understood.

### TH-01B — Puzo's notice examined

**Story purpose:** Establish Claire's later contribution.

**Player sees:** A pompous notice claiming that rescue attempts require a permit, three witnesses, and a neat signature in blue ink.

**Choices:**

1. Return to the doorstep.
2. Make a note to seek legal help. **To decide:** what earlier task earns Claire's goodwill.

**Link:** Returns to TH-01 with the legal problem understood.

### TH-02 — Divide the trouble

**Story purpose:** Turn the Old Custom into a practical rescue plan. This remains a one-player page: the player chooses the next action, and trusted characters perform their story roles.

**Entry requirement:** The player has recognised, learned, or been taught **A trouble shared is a trouble halved**.

**Player sees:** A compact four-part checklist. Each completed job remains visibly ticked on return.

```text
[ ] Hold and align the ironwork
[ ] Challenge Puzo's notice
[ ] Keep the guards occupied
[ ] Release the inner latch
```

**Choices:**

1. **Ask Christian to handle the ironwork.** Requires Christian's goodwill. Success sets `ironwork-ready`.
2. **Ask Claire to challenge the notice.** Requires Claire's goodwill. Success sets `notice-defeated`.
3. **Distract the guards with the sword.** The player's physical contribution. Success sets `guards-occupied`.
4. **Ask the Princess to release the inner latch.** Available only when the first three jobs are complete. Success sets `inner-latch-ready`.
5. **Open the front door.** Available only when all four jobs are complete; leads to TH-03.

**To decide:** What the player can do if they arrive without Christian's or Claire's goodwill. The expected answer is a recoverable return route, never an unwinnable state.

### TH-03 — Rescue at the front door

**Story purpose:** Pay off the plan in a short, active sequence.

**Player sees:** Christian calls that the mechanism is aligned; Claire declares the notice legally embarrassing; the player has the guards' attention; the Princess releases the latch.

**Choice:**

1. **Open the door and rescue the Princess.** Leads to TH-04.
2. **Let Puzo explain himself.** Comic side response, then remain on TH-03.
3. **Ask whether anyone would like tea first.** Comic side response, then remain on TH-03.

### TH-04 — The Princess is rescued

**Story purpose:** True ending. The player, allies, and Princess have undone Puzo's scheme through practical cooperation rather than a final insult contest.

**Player sees:** The rescue succeeds. The Princess is active in the resolution; Mario Puzo remains available for the next scene, epilogue, or sequel decision.

**Choices:**

1. Read the epilogue.
2. Start again.

**To decide:** Mario Puzo's final outcome, the Princess's own next action, and whether the game ends here or opens a final epilogue location.

## Backwards-design queue

To turn this finale into a full game, plan these pages next, working backwards:

1. Claire's legal-help route and the task that earns her goodwill.
2. Christian's mechanical-help route and the task that earns his goodwill.
3. The learning route and optional recognition shortcut for “A trouble shared is a trouble halved.”
4. The route from the existing Heath Lane chapter to 10 Heath Lane.
5. The player’s sword-based guard-distraction scene.
6. The Princess's earlier clues, so her final contribution feels earned rather than sudden.
