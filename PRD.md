# Product requirements

The owner's complete specification is the authority. This file summarizes it and records later decisions.

## The idea

The player walks the same Paris quay in four periods while painting changes around them. At each stall they choose one painting from four to six, without names or prices. Then they learn which one history came to remember, and why. The game should feel like a cultural experience, not a quiz.

**Success** means that the player remembers paintings and arguments, not only a score.

## The game

| Chapter | Works from | Set in |
|---|---|---|
| Romanticism and Realism | 1830–1860 | 1860 |
| Impressionism | 1870–1886 | 1886 |
| Post-Impressionism | 1886–1905 | 1905 |
| The Birth of Modernism | 1905–1914 | 1914 |

- 40 prepared rounds, 10 per chapter, two at each of five difficulty levels. 240 different paintings.
- A journey plays 12 rounds, three in every chapter: an easy one (level 1 or 2), a middle one (3) and a hard one (4 or 5). The number is `CHOICES_PER_CHAPTER` in `src/game/playthrough.ts`. The next journey avoids the rounds of the last one, so two journeys in a row show entirely different stalls.
- At the end: score, collection, an estimate where documented sales exist, and a result card to share.

- Six languages: English, Russian, French, Spanish, German and Italian.

**Not included:** a server, accounts, a leaderboard.

## Changes the owner asked for after the prototype

1. Less text, and no subtitle on the opening page
2. One phrase per painting
3. No "Look at the paintings" step: the paintings appear on arrival
4. PT Sans
5. "Created by Alex Shlykov" with a link in the credits
6. A counter of all choices at the top
7. A three-sentence introduction to each period: what it is known for and why it matters
8. The quay itself painted in the manner of each period
9. Every screen made for phones and tablets too
10. Three choices per period instead of five, to begin with
11. A choice of language, with the whole game in Russian, French, Spanish, German and Italian as well as English
12. The marks at the top show each result: green if history chose the same painting, burgundy if not
13. Sharing made for each network. A shared link shows the player's score, not only the game
14. "Created by Alex Shlykov" on the first page, as a link to buildtounderstand.dev. Privacy moved into the credits
15. "Next era" on the button at the end of a period

They take precedence over the original specification.

## Decisions

| Decision | Reason |
|---|---|
| Choosing takes two steps: select, then "Take it home" | Prevents accidental choices and leaves room for a closer look |
| All paintings on a wall have the same area | Size would otherwise hint at importance |
| The number of paintings varies from four to six at random | Required, and it hides any pattern |
| Prices appear only after the last choice | Before that they would turn the game into a guess about money |
| The results say what choosing at random would give | A score of 2 or 3 out of 12 is about chance, and the player should know |
| The game starts in the language of the browser if it has it, otherwise in English | One click fewer. The list on the first page and in the settings changes it at any moment, and the choice is remembered |
| A shared link carries the language and the score, nothing else | Enough for a personal preview without a server and without personal data |
| The phone's share sheet gets the picture alone | Together with a link, some apps keep only the link |
| The collection shows only what the player chose | It is their collection, right or wrong |
