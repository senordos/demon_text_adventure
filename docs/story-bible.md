# Demon — story bible

## Character profiles — playable rescue

| Person | Who and where | Enjoys / character | Contribution and requirements |
| --- | --- | --- | --- |
| King Herbie | King, City Gates | Personal interests open | Gives the quest, sword and 100 gold at the start. |
| Queen Freda | Captive at No. 10 Heath Lane | Personal interests open | Reveals her identity at the rescue; reach her through the lava and alarm room. |
| Makinas Mantar | Villain, No. 10 Heath Lane | Motives open | Creates the final obstacle; player combines the others' help to defeat it. |
| Claire | Solicitor and Christian's cousin, Wigan Street | Rugby; childhood rides with Christian at the Linear Park | Sends the player to Laura; after Laura's message and recovery of her file at the rugby ground, authorises the rescue, teaches “A trouble shared is a trouble halved” and “Don't count your chickens before they hatch”, and explains the key. |
| Laura | Artist, West Street | Art | Can be met at any time; after Claire sends the player, sends them back to Claire with the message needed for her help and teaches “All that glitters is not gold”. |
| Andy | Christian's cousin, Andy Street | Snooker | After the player helps steady his table, presses a spare key into market soap to make the lock-pattern record for Christian. Older paper rubbings remain valid. |
| Christian | Mechanic, Christian Street | Mechanical work; other interests open | Melts the starting sword and makes the Heath Lane key using Andy's pattern record. |
| Becky (Rebecca) | Musician, Christian's sister, T'Dog and t'Partridge on Manchester Road | All instruments, Château Talbot; good with children | After the player secures her piano with the fisherman's rope, introduces Christian and teaches “Go the extra mile”. |
| Mark | Tennis player, Acton Avenue | Tennis | Lends the racquet used to reach the final switch and teaches “A bird in the hand is worth two in the bush” through the practical golf-bag swap. |
| Jade | High Street; personal details open | Not yet established | Provisional fictional role: teaches “Look before you leap”, “Don't put all your eggs in one basket”, and how to notice the beams. |
| Rob | His house on residential East Street | Whisky | Offers whisky tasking and asks how the player will pay. He teaches “You don't get owt for nowt”; after accepting whisky, teaches “If a job's worth doing, it's worth doing well”. |
| Sylvester and Ringo | Low Street | Sylvester is Ringo's neighbour; Ringo is the porter. | Together they teach “Many hands make light work” after the player helps fix their cart. |
| Mr. Brownie | Harbour Street | Fisherman; repeatedly disappointed by crabs. | After the player helps retrieve his net, teaches “If at first you don't succeed, try, try again” and gives 30 gold and fishing rope. The rope secures Becky's piano; a replacement is available if needed without another gold reward. |
| Market stallholders | Market Street | Personal details open | Separate booze and soap stalls sell whisky for 20 gold and soap for 10; paid market work prevents a money dead end. The merchant returns a sword traded in an older version for free. |

Jade's occupation and personal interests are not established; her light-pattern encounter is a provisional game invention. The racquet and the fictional dialogue are gameplay choices, not claims about the real people. Each named person's contribution is required for the ending.

## Purpose

This document holds the enduring story logic behind individual screens: what the player is trying to achieve, why each major obstacle exists, and how character anchors, maxims, items, and locations contribute to the route. The visual route map is generated in [the story map](story-map.md); named-character continuity lives in [the character bible](character-bible.md).

The story bible is an authoring artifact, not game code. It should remain clear enough to discuss and alter without touching screen prose or JavaScript.

## Canonical premise

The Princess of Gaalway has been kidnapped by Makinas Mantar. King Herbie gives the player one hundred gold pieces and a sword, then sends them into Gaalway to rescue her. The sword is not for fighting: Christian can melt it to make a key. Old Customs are cultural knowledge used for practical and social obstacles, not sword-duel replies.

The journey always begins at the City Gates. Model the gates visually on Warrington's Golden Gates, and use them as the opening landmark for the story. Update the City Gates artwork to reflect this when the opening is developed.

The current opening artwork adapts the original walled-gate composition with gilded ironwork inspired by [Warrington Borough Council's account of the Golden Gates](https://www.warrington.gov.uk/history-golden-gates) and the [Oxford Archaeology photographic description](https://eprints.oxfordarchaeology.com/6278/1/L11177_Report_combined.pdf#page=1). It is a fictional adaptation, not a measured reconstruction. The [Dog and Partridge on Manchester Road](https://www.geograph.org.uk/photo/2786344) and the [Old Market Place tea-party sculpture](https://www.warrington.gov.uk/sites/default/files/2019-09/welcome_to_warrington.pdf#page=6) are real local references; the game interiors and other street scenes are imagined rather than verified likenesses.

## The royal reveal

At the end of the adventure, the person the player has been sent to rescue as the Princess turns out not to be a princess at all: she is **Queen Freda**. The King is **King Herbie**. Preserve the opening's description of the rescue as a princess quest so Queen Freda's identity can be revealed at the end. Develop why the player was told she was a princess and how Freda and Herbie react to the misunderstanding.

## Current playable chapter

The current package has a playable route through the rescue sequence:

1. The player leaves the City Gates for Low Street, Harbour Street or Market Street. Low Street teaches “Many hands make light work”; Harbour Street teaches “If at first you don't succeed, try, try again”.
2. Claire on Wigan Street sends the player to Laura on West Street and asks for her file from the rugby ground. Laura sends the player back; Claire explains and authorises the rescue.
3. The player buys soap at the market. After the player helps Andy on Andy Street, he presses his spare key into the soap to record the pattern. Christian melts the sword and makes the key using that impression; older lock rubbings still work. Both approaches to Heath Lane require that same key. A previously traded sword can be reclaimed from the market merchant for free, even if an old brass blank is still carried.
4. Mark lends a racquet; Jade teaches careful observation. At the Manchester Road pub, the player helps Becky secure her piano using the fisherman's rope, then learns about Christian and “Go the extra mile”. Friendly residents at the separate big house offer tea and teach “Better safe than sorry”. Rob teaches “You don't get owt for nowt”, accepts market whisky and teaches a second saying afterwards.
5. At No. 10, the player combines these contributions to cross the lava and alarm lasers, defeat Mantar and discover the captive is Queen Freda. Failed attempts are safe and offer hints.

The current narrative reference is [the story map](story-map.md). The physical navigation graph is `games/demon/map.json`, not this document.

## Warrington-inspired story additions

These notes capture both playable elements and ideas for further development. The playable route is summarised above; details below remain open where marked.

- **Acton Avenue and Warrington Golf Club:** Acton Avenue is based on Acton Avenue in Appleton, Warrington. A secret passage leads from the avenue to the hidden location **Warrington Golf Club**. The player discovers it by asking the right person the right question. Decide who knows, what question reveals the passage, how the player can learn to ask it, and what awaits at the club.
- **Manchester Road:** The big house and **T'Dog and t'Partridge Pub** are separate destinations. The house's friendly residents offer tea and teach “Better safe than sorry”; the pub is reached through a passage, and Becky is met inside.
- **Market Street tea party:** Place a Mad Hatter's Tea Party table on Market Street and make it part of the story, rather than merely background decoration. Develop its inhabitants or visitors, dialogue, and a meaningful interaction or clue. Update the Market Street artwork to include the table when this scene is implemented.
- **No. 10 Heath Lane:** Heath Lane is a special destination at the end of the game. The player must enter No. 10, where mysterious things happen. At one point the floor turns to lava, and the player must cross from one side to the other without triggering the lasers that act as alarm sensors. Develop the room, clues, crossing method, consequences of triggering the alarm, and how this challenge fits into the Princess's rescue.
- **Culcheth Linear Park:** Include the former railway route as a story location, inspired by Christian's childhood rides there with his cousin Claire, the solicitor. Develop the old railway setting and a possible connection to Claire, including characters, clues or encounters; its connection to Gaalway's streets remains to be decided. [Culcheth village walk](https://culcheth.org.uk/culcheth-walk/)
- **London Bridge pub:** Include a pub inspired by the London Bridge in Stockton Heath. Develop its characters and role in the story, and decide how it relates to the Bridgewater Canal and the existing T'Dog and t'Partridge Pub. [Stockton Heath photographs and local history](https://mywarrington.org/stockton-heath/)
- **Becky and the music:** At T'Dog and t'Partridge, the landlord asks if anyone has something to secure Becky's rolling piano to a wall hook, without revealing the solution. The choice reflects the item in the player's hands: the fisherman's rope works, the sword fails comically and can be retried, and other or empty hands prompt inventory selection. After helping, the player learns “Go the extra mile” (a user-supplied candidate chosen for this encounter). Becky reveals she can play guitar because Christian wouldn't go for his lesson; when asked who he is, she identifies him as her brother, who has a garage and can help make things. She can play any instrument and plays with a glass of Château Talbot; she won't drink anything else. See [Becky's character profile](character-bible.md#becky).
- **Becky and children:** Becky is really good with children and has a gift for listening and patience. Develop a story she tells the player about that experience, teaching a useful insight about listening and patience. Give her encounter time to breathe, with humour arising from her character and conversation; the particular story and how its insight helps the player remain to be decided.
- **The swing bridge:** Include a swing bridge inspired by the crossing over the Manchester Ship Canal at Stockton Heath. Its opening should cause complete mayhem; develop the comic consequences and how the player navigates the disruption. [Stockton Heath Parish Council](https://stocktonheathpc.org.uk/wp-content/uploads/2024/03/Agenda-Pack-April-2024.pdf#page=21)
- **Bridgewater Canal:** Include the canal as a possible alternative route through the adventure. Decide its access points, who or what the player meets along it, and how it reconnects with the main route. [Warrington Borough Council](https://www.warrington.gov.uk/village-life-stockton-heath-lymm-culcheth)

## Original streets: ideas to develop

Keep the original street names. These are possible story directions, not implemented encounters:

- **Claire and Laura's circular clue:** Claire introduces Laura by sending the player to find her somewhere else, not in Claire's building. The player finds Laura making art and can ask, “Where did you learn to do this?” She replies, “Art college.” The follow-up question, “How did you get into art college?” receives: “The same old usual, boring, normal way you get in. Failed my exams and applied.” Laura then asks what the player wants. When told, she says, “Yes, good. Claire will tell you all about it,” sending the player back to Claire. Decide what the clue concerns, where Laura is, and what Claire reveals on the return visit so the exchange advances the story as well as being funny.
- **Laura's saying — proposed:** “Look again; there's more than one way to see a thing.” Laura could teach this while making art, encouraging the player to look for an alternative perspective or route. Decide its final wording and where the player can use it; it is a proposed game saying, not an attributed quotation.

- **Andy Street:** Include snooker, inspired by Christian and his cousin Andy playing together. Develop a snooker venue or encounter and decide how Andy and a game of snooker contribute a clue or help the player.
- **Christian Street:** Build on Christian's existing garage and key-making role.
- **East Street:** A residential road with Rob's house. Its handwritten door sign reads exactly “whisky tasking”. Rob is encountered inside, where he offers whisky tasking and asks how the player will pay without naming the solution or directing them to a shop. The player offers the item in their hands; whisky succeeds, other items receive a response and can be retried. Empty hands prompt inventory selection, and the player can switch items without leaving.
- **Harbour Street:** Build on Claire's missing file and explore a possible connection to the canal.
- **High Street:** Consider an old railway entrance or other connection to Culcheth Linear Park.
- **Low Street:** Consider an approach to the canal and its alternative route.
- **West Street:** Consider the street being caught up in the swing-bridge mayhem.
- **Wigan Street:** Rugby is planned here; its story will be developed later. Preserve its existing council-counter and Claire's chambers roles while designing it.

The tea party is inspired by the real granite sculpture in Warrington's Old Market Place, described in [Warrington Borough Council's visitor guide](https://www.warrington.gov.uk/sites/default/files/2019-09/welcome_to_warrington.pdf#page=6). [Golden Square's Old Market Square page](https://gswarrington.com/the-old-market-square-gets-its-own-identity/) also identifies the sculpture as a landmark. Use these as location and visual references while developing an original Demon scene; decide its precise appearance and story role during design.

## Future story structure

The complete game should be a chain of understandable needs, with optional exploration and comic failures around it:

```text
Find the route to the Princess
  → learn why Makinas Mantar's defences cannot simply be crossed
  → obtain legal authority or the correct interpretation of a restriction
  → solve a practical mechanical obstacle
  → learn and apply required maxims
  → reach the final defence and rescue the Princess
```

Claire and Christian are implemented story anchors. Claire makes legal authority available after the player recovers her file; Christian resolves the mechanical key problem after the player brings the sword and lock-pattern record. The player still assembles the solution; no character should solve the game on their behalf.

## Backbone rules

- Every mandatory checkpoint must state what it requires and where each requirement can be learned, found, traded for, made, or earned.
- Every required item and maxim must be obtainable before it is demanded.
- A clue should point to the next useful place or person; it should not merely restate the current problem.
- Optional branches can grant shortcuts, comic scenes, alternate solutions, or richer character context, but must rejoin the main route cleanly.
- A wrong choice may cost health, time, dignity, or position, but must lead to a recoverable state or an explicit comic failure/restart.
- Character contributions are bounded: advice, authority, object, service, maxim, or witness information. This preserves the player's role as problem solver.
- Old Customs should reward prior learning rather than general-knowledge guessing. See [the Old Customs puzzle specification](old-customs-puzzle-spec.md).

## Authoring references: sayings and dialogue

Keep these as two separate resources. The phrasebook is for proper sayings and idioms with meanings; regional words, greetings and turns of speech are for character dialogue only. These lists are authoring references, not instructions to add content automatically to the playable game. Choose voices individually, without giving every character the same dialect or treating a region as a stereotype. Meanings below are working explanations; local and family usage can vary.

### Sayings glossary for the phrasebook

**Accepted favourites**

| Saying | Meaning |
| --- | --- |
| You don't get owt for nowt | Something worthwhile generally requires something in return. |
| If a job's worth doing, it's worth doing well | Take proper care over worthwhile work. |
| A bird in the hand is worth two in the bush | A sure thing may be better than a larger uncertain prospect. |
| If at first you don't succeed, try, try again | Keep trying after failure. |
| Many hands make light work | Working together makes a task easier. |
| Trouble at mill | There is trouble or a problem brewing. |
| Ne'er cast a clout till May be out | Don't discard warm clothing too early in spring. |

The user selected “trouble at mill” and “ne'er cast a clout till May be out”. Other selections from the numbered spoken suggestions are ambiguous because the numbering was inconsistent: confirm them before treating them as favourites.

**Rejected:** “Shy bairns get nowt.” It is not used by the current rescue route; obsolete prototype scenes and data remain for later cleanup.

**Candidates — not yet selected**

| Saying | Meaning |
| --- | --- |
| Better safe than sorry | Take precautions to avoid regret. |
| Look before you leap | Consider the consequences before acting. |
| A penny saved is a penny earned | Saving money is as useful as earning it. |
| Something is better than nothing | A modest gain is preferable to none. |
| Don't count your chickens before they hatch | Don't rely on an outcome before it happens. |
| The early bird catches the worm | Acting early can bring an advantage. |
| Birds of a feather flock together | Similar people tend to gather together. |
| Kill two birds with one stone | Achieve two aims with one action. |
| As the crow flies | In a straight line, rather than along a route. |
| Like water off a duck's back | Criticism or trouble has little effect. |
| Beggars can't be choosers | Someone in need may have to accept what is offered. |
| Quit while you're ahead | Stop before risking a gain. |
| Half a loaf is better than none | Some benefit is better than nothing. |
| Don't put all your eggs in one basket | Don't risk everything on one plan. |
| Leave well enough alone | Don't interfere with something that is satisfactory. |
| A little bird told me | An unnamed source supplied the information. |
| Free as a bird | Free from restrictions or obligations. |
| Eat like a bird | Eat very little. |
| Spread your wings | Try new things and become more independent. |
| Feather your own nest | Enrich yourself, often at others' expense. |
| Bite the bullet | Face a difficult or unpleasant situation with courage. |
| Hit the nail on the head | Describe or identify something exactly right. |
| Cut corners | Save time or effort by skipping necessary steps, often reducing quality. |
| Burn the midnight oil | Work or study late into the night. |
| Go the extra mile | Make more effort than is required or expected. |
| A blessing in disguise | Something that seems unfortunate but turns out to be beneficial. |
| Under the weather | Feeling unwell. |
| Once in a blue moon | Very rarely. |
| The best of both worlds | The advantages of two different things at once. |
| Jump on the bandwagon | Join an activity or trend because it has become popular. |
| Spill the beans | Reveal a secret. |
| Sit on the fence | Avoid choosing a side or making a decision. |
| Beat around the bush | Avoid addressing a subject directly. |
| See eye to eye | Agree with someone. |
| Pull someone's leg | Tease someone by saying something untrue as a joke. |

### Northern English dialogue guide

The following are for dialogue, not phrasebook entries. These brief glosses are working authoring notes; the user's intended usage takes precedence where it differs.

| Words and expressions | Working meaning or use |
| --- | --- |
| Ey up; ow do; now then; alreet; areet | Greetings or ways of asking how someone is. |
| Howay man | An encouragement or exclamation associated with the North East. |
| See thee; ta-ra; toodle pip; cheerio; ta-ta | Farewells. |
| Ta | Thanks. |
| Nowt; owt | Nothing; anything or something. |
| Yonks | A very long time. |
| Our kid | A sibling or close younger person; usage varies. |
| Mad for it | Very enthusiastic or eager. |
| Mint; sound; boss | Excellent, good, or fine, depending on context. |
| Mither | Fuss, bother, or pester. |
| Hanging | Feeling very unwell, especially after drinking; usage varies. |
| Chuddy | Chewing gum. |
| Bobbins | Nonsense or rubbish. |
| Mon; lass; cocker | Forms of address: man, girl or woman, and an affectionate familiar address. |
| Sithe | Look or see; also used as a farewell in some contexts. |
| Clamming | Very hungry; usage varies. |
| Skrike | Cry or shriek. |
| Lobby | A stew or similar dish; local recipes vary. |
| Bevvy | A drink, often alcoholic. |
| Made up | Very pleased. |
| Wool | A regional nickname or outsider label whose usage varies; use with care. |
| Leg it | Run away or hurry off. |
| Swear down | An emphatic assurance that something is true. |
| Barm; bap; muffin | Regional names for a bread roll. |
| Nesh | Sensitive to cold. |
| Ginnel; jigger; entry | A narrow passage or alley; local terminology varies. |
| Scran | Food. |
| Keks; kecks | Trousers, or underwear in some usage. |
| It's a rum do | It's an odd or troublesome situation. |
| By gum; by eck | Exclamations of surprise or emphasis. |
| Corporation pop | Tap water. |
| Wigan kebab | A pie served in a bread roll. |
| Give up taking sugar | A humorous phrase; intended local meaning and use to confirm. |
| As awkward as Dick's hatband | Very awkward. |
| Three sheets to the wind; trollied | Drunk. |
| Soz | Sorry. |
| Muppet | A foolish person; tone depends on context. |
| Ducking | Skiving, in the user's usage. |
| Chucking it down | Raining heavily. |
| Put wood in th'ole | Close the door. The user liked this expression and explicitly placed it in dialogue, not the phrasebook. |

## Authoring sequence

Next session: write one complete, unhurried and funny successful journey as if it were a book, from the Golden Gates through the Queen Freda reveal. Give each encounter room for character and humour. Use the character cards to connect facts, comic moments and useful discoveries; leave undecided details open for discussion. Then break the story into game pages, providing ways to progress, explore, find hints and return to useful places. Keep the original street names, and develop Wigan Street's rugby later. The existing playable chapter is a prototype, not the finished version of these ideas.

1. Add or revise a node and its edges in `docs/story-map.md` or the adventure design book.
2. Inspect the Mermaid view for missing routes or circular dependencies, then verify physical travel separately in `games/demon/map.json`.
3. Record the story reason, character anchor, and any maxim/item dependency here and in the character bible.
4. Implement or revise the corresponding screens in `games/demon/game.json`.
5. Play the route from a clean save and test at least one wrong-but-plausible route.
