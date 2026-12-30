# Product requirements

The owner's complete specification is the authority. This file summarizes it and records the decisions made while building the prototype.

## The idea

The player walks the same Paris quay in four periods while painting changes around them. At each stall they choose one painting from four to six, without names or prices. Then they learn which one history came to remember, and why. The game should feel like a cultural experience, not a quiz.

**Success** means that the player remembers paintings and arguments, not only a score.

## The full game

| Chapter | Works from | Set in | Status |
|---|---|---|---|
| Romanticism and Realism | 1830–1860 | 1860 | Concept image |
| Impressionism | 1870–1886 | 1886 | Playable prototype |
| Post-Impressionism | 1886–1905 | 1905 | Concept image |
| The Birth of Modernism | 1905–1914 | 1914 | Concept image |

- 40 prepared rounds, 10 per chapter, two at each of five difficulty levels. 240 different paintings.
- A journey plays 20 rounds: one at each level, in rising order, in every chapter.
- At the end: score, collection, valuation where reliable sales exist, share cards.

## The prototype

Three rounds at levels 1, 3 and 5, three merchants, 18 paintings. The planner already handles the full size, which is tested with a made-up dataset of 40 rounds.

**In:** opening, chapter introduction, continuous walk, merchant, choosing, inspection and zoom, confirmation, reveal, collection, saving, sound, responsive layouts, analytics events, credits.

**Not in yet:** merchants 4 and 5, the other three periods, chapter transitions, valuations, share cards, collection sorting and filters, languages other than English.

## Decisions

| Decision | Reason |
|---|---|
| Choosing takes two steps: select, then "Take it home" | Prevents accidental choices and leaves room for a closer look |
| All paintings on a wall have the same area | Size would otherwise hint at importance |
| The number of paintings varies from four to six at random | Required, and it hides any pattern |
| A summary replaces the final results screen | The real one belongs to the full game |
| The collection shows only what the player chose | It is their collection, right or wrong |

## Open questions for the owner

They are listed in [review/README.md](review/README.md).
