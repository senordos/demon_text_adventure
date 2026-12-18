# Demon — character bible

## Purpose

This is the design-time source of truth for named characters. It gives the story a stable set of people with skills, motives, voices, and plot anchors before their scenes are written. It is not the live game data file and does not itself make a character appear in play.

The game will also retain generic background characters: traders, guards, ferry passengers, and passers-by whose purpose is atmosphere, a small joke, or a local clue. Named characters appear only where the story benefits from their particular skill or relationship.

## Privacy and visual-reference rule

The supplied original photographs and character-reference images are private working material in `games/demon/assets/reference_assets/photos/`. They are deliberately excluded from the game build. A profile may name its local EGA reference file for authoring continuity, but the game should use only approved, game-ready artwork. Before a named person becomes a public character, decide whether their real name, likeness, and backstory are appropriate for a public game, or give them a fictional in-world name.

## How profiles connect to the game

Each named character supplies one or more **story anchors**: a capability, clue, object, authority, relationship, or maxim that makes a later part of the adventure possible. Scenes remain baked game content, but scene authors refer back to this document rather than recreating a person's personality each time.

Character profiles do not need to become runtime data until gameplay needs a reusable character rule. The engine does not need to know who Claire or Christian is; package scenes contain the required text, requirements, and effects.

## Profile template

Every person in the game needs a character card with **a fact**, **something funny**, and **something the player learns or obtains** (a clue, saying, item, key, or other contribution to completing the adventure). Leave unknown details open rather than inventing personal facts. Not every contribution needs to be mandatory; decide its place in the complete story before making it a requirement.

| Field | What to record |
| --- | --- |
| Stable ID | Lowercase, hyphenated content identifier. |
| Working name | The current authoring name; later replace if a fictional public name is chosen. |
| Status | Draft, implemented first encounter, approved, or retired. |
| Role and home base | Occupation, shop/house/area, and likely map location. |
| Visual direction | Short EGA-art direction and local-only reference filename, if one exists. |
| Skills and limits | What this person can help with and what prevents them simply solving the game. |
| Voice | A few concise notes on rhythm, vocabulary, priorities, and comic angle. |
| Story anchors | The legal, practical, social, or maxim-related things this character enables. |
| Maxim relationship | Sayings taught, tested, misunderstood, or otherwise connected to the Book of Questionable Wisdom. |
| State changes | What changes after meeting, helping, offending, or completing their request. |
| Scene use | Intended first meeting, recurring locations, and likely EGA scene needs. |
| Relationships | Connections to the Princess, Puzo, other characters, or the town. |

## Initial named-character register

### Claire — draft

| Field | Current design direction |
| --- | --- |
| Stable ID | `claire-solicitor` |
| Role and home base | A solicitor or legal adviser; exact office and map location to be decided. |
| Visual direction | Local-only reference: `games/demon/assets/reference_assets/photos/claire_EGA.jpg`. Public character art still requires approval. |
| Skills | Reads ancient agreements, spots loopholes, drafts permissions, and knows which authority has accidentally signed away a right of way. |
| Limits | Will not help without a properly framed question, plausible evidence, or an appointment that is technically valid. |
| Voice | Calm, precise, dry, and unhurried while everybody else is in a panic. |
| Story anchors | A legal requirement blocks a route, object, or action. Claire identifies the rule and the evidence or wording needed to satisfy it. |
| Maxim relationship | Can teach a formal or archaic maxim whose precise wording matters. |
| Scene use | A consultation scene, followed later by a consequence of her advice rather than repeated exposition. |

### Christian — implemented first encounter

| Field | Current design direction |
| --- | --- |
| Stable ID | `christian-wheelwright` |
| Role and home base | A carriage, wheel, and mechanical-repair specialist at Señor Dos' Garage on Christian Street. |
| Visual direction | Local-only reference: `games/demon/assets/reference_assets/photos/christian_EGA.jpg`. The game currently uses an approved 320×200 strict-16-colour EGA garage scene derived from this direction. |
| Skills | Diagnoses wheels, axles, gates, pulleys, winches, ropes, and other practical contraptions; offers grounded engineering advice. |
| Limits | Needs the correct parts, a safe working space, or a reason not to repair something in the most expensive possible way. |
| Voice | Practical, curious, and ready with an analogy involving a wheel that has definitely failed before. |
| Story anchors | Turns the brass key blank and East Street lock-pattern rubbing into the Heath Lane key; explains why a normal key will not satisfy the gate. |
| Maxim relationship | Can teach a practical saying about preparation, leverage, or not trusting a wheel simply because it is round. |
| Scene use | Christian Street arrival, Señor Dos' Garage introduction/advice, and the key-cutting exchange after the player brings both materials. |

### Other drafted visual references

These people have local EGA reference images but no approved game role yet. Do not invent their profiles prematurely; their role should grow from the needed story anchor and their own ideas.

| Working name | Proposed stable ID | Local-only reference | Status |
| --- | --- | --- | --- |
| Andy | `andy` | `games/demon/assets/reference_assets/photos/andy_ega.jpg` | Role to define |
| Becky | `becky` | `games/demon/assets/reference_assets/photos/becky_EGA.jpg` | Musical character; story role to define |
| Jade | `jade` | `games/demon/assets/reference_assets/photos/jade_EGA.jpg` | Role to define |
| Laura | `laura` | `games/demon/assets/reference_assets/photos/laura_EGA.jpg` | Role to define |
| Mark | `mark` | `games/demon/assets/reference_assets/photos/mark_EGA.jpg` | Role to define |
| Rob | `rob` | `games/demon/assets/reference_assets/photos/rob_EGA.jpg` | Role to define |

### Becky

Becky is short for Rebecca; everyone calls her Becky. Christian is her brother. She can play any instrument, including violin, piano and flute. She can even play guitar because Christian wouldn't go for his lesson. She always plays while drinking a glass of Château Talbot, and she won't drink anything else. She is also really good with children, with a gift for listening and patience. At T'Dog and t'Partridge, helping secure her piano leads to her story, her introduction to Christian's garage, and “Go the extra mile”.

## Character cards — working notes

These cards gather what is known; “to develop” is intentional, not an invitation to invent personal details as fact. Generic characters can be combined or named as the story develops.

| Person | Fact | Funny detail or possibility | Player learns or obtains |
| --- | --- | --- | --- |
| Claire | Solicitor; Christian's cousin, who rode with him at Culcheth Linear Park. | Sends the player to Laura, who sends them straight back. | Legal help after her file is recovered; teaches the shared rescue plan and the warning not to claim victory too soon. |
| Christian | Works on mechanical problems at Señor Dos' Garage. | Wouldn't go to his guitar lesson; Becky learned instead. | Cuts the Heath Lane key from a blank and lock-pattern rubbing. |
| Andy | Christian's cousin; they played snooker together. | Snooker encounter to develop. | Clue or useful contribution to develop. |
| Becky (Rebecca) | Plays any instrument; patient and a good listener, especially with children; drinks only Château Talbot while playing. | Learned guitar because Christian wouldn't go for his lesson. | A story about listening and patience; its use in the adventure is to develop. |
| Laura | Makes art and attended art college. | Failed her exams and applied; sends the player back to Claire. | Teaches “All that glitters is not gold” while examining a gilded frame. |
| King Herbie | The King who sets the rescue in motion. | Why he calls the rescue a princess quest is to develop. | The quest, sword and 100 gold pieces. |
| Queen Freda | The supposed Princess is actually Queen Freda, revealed at the end. | Her reaction to the misunderstanding is to develop. | Her contribution to the ending and rescue is to develop. |
| Makinas Mantar | The villain connected with No. 10 Heath Lane. | Comic character and motives to develop. | Clues or information obtainable from him are to develop. |
| Gatekeeper | Gives advice in the current game. | Comic detail to develop. | Points the player towards Claire and teaches a saying in the current route. |
| Brass merchant | Has a key blank in the current game. | Comic detail to develop. | Brass key blank in exchange for Claire's authorisation. |
| Market porter | Knows about the stranded delivery. | Comic detail to develop. | Points towards East Street and teaches “many hands make light work”. |
| Cart driver | Has a stranded cart on East Street. | Comic detail to develop. | Gives the lock-pattern rubbing after being helped. |
| Harbour cleaner | Knows about the culvert in the current game. | Comic detail to develop. | Advice leading to Claire's missing file. |
| Council clerk | Works at the Wigan Street counter in the current game. | Reluctance to volunteer information. | Helps direct the player to Claire. |
| Jade | Studies reflected light on West Street. | To develop with the user. | Teaches careful observation and “Don't put all your eggs in one basket”. |
| Mark | Plays golf beyond Acton Avenue. | Carries a bag of unexplained Dutch purchases. | Teaches “A bird in the hand is worth two in the bush” through a practical swap. |
| Rob | Offers whisky tasking on East Street. | To develop with the user. | Teaches fair exchange and doing a job properly. |
| Sylvester and Ringo | Sylvester is Ringo's neighbour; Ringo is the Low Street porter. | Argue over a stubborn cart wheel. | Teach “Many hands make light work”. |
| Mr. Brownie | Harbour Street fisherman. | Repeatedly disappointed by crabs. | Teaches persistence and gives the fishing rope. |
| Other people encountered | Identify each as the complete story is written, including any tea-party figures, pub or canal characters and guards. | To develop. | To develop. |

## Story spine, before scene prose

The story should be planned as a chain of needs, not merely a route through locations. Named characters make the chain believable:

```text
Rescue the Princess
  └─ reach Makinas Mantar's final defence
       ├─ resolve a legal or authority-based restriction → Claire
       ├─ resolve a mechanical route, machine, or vehicle problem → Christian
       ├─ learn required maxims through people and places
       └─ assemble ordinary objects that become useful in a ridiculous context
```

This is intentionally not a finished plot. It establishes that each named character has a useful, bounded contribution, while the player remains the person who connects clues, gathers the required knowledge, and makes the decisions.

## Authoring workflow

1. Define the required story anchor before assigning a character to it.
2. Complete a profile before writing that character's first dialogue-heavy scene.
3. Give each named character a first scene, a useful scene, and a changed-or-return scene where appropriate.
4. Connect each maxim to a discoverable speaker, place, or document before requiring it.
5. Add scene-specific text and choices to `games/demon/game.json` only after the profile and route dependency are clear.
6. Keep a character's public name, visual depiction, and personal references under review before publication.
