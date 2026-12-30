# Prototype review

For the project owner. Everything here is review material and is not part of the game.

## 1. Play first

```sh
npm install
npm run build
npm run preview
```

Open http://localhost:4173. A journey takes a few minutes. Turn the sound on, and try it once on a phone-sized window.

Please play before you open the curation review, because that file contains all the answers.

## 2. Then look

| What | Where |
|---|---|
| The walk, recorded from the real game (19 seconds, no sound) | [walk-recording.mp4](walk-recording.mp4) |
| Three positions along the route, without interface | [1](screenshots/04-position-1-environment.jpg), [2](screenshots/04-position-2-environment.jpg), [3](screenshots/04-position-3-environment.jpg) |
| Approaching a merchant | [screenshot](screenshots/03-approaching-merchant-1.jpg) |
| Choosing, inspecting, reveal | [choosing](screenshots/06-choosing.jpg), [inspecting](screenshots/07-inspecting.jpg), [reveal](screenshots/09-reveal-other-chosen.jpg) |
| Phone | [merchant](screenshots/phone-2-merchant.jpg), [choosing](screenshots/phone-3-choosing.jpg), [reveal](screenshots/phone-5-reveal.jpg) |
| The same place in all four periods | [concept-sheet.jpg](concept-sheet.jpg) |
| Map of the route, cameras and merchants | [route-map.png](../references/maps/route-map.png) |
| Period images beside the painted view | [reference-sheet.jpg](../references/maps/reference-sheet.jpg) |
| The three rounds without answers | [level 1](blind-sheet-level-1.jpg), [level 3](blind-sheet-level-3.jpg), [level 5](blind-sheet-level-5.jpg) |
| **All answers, evidence and licenses** | [CURATION-REVIEW.md](CURATION-REVIEW.md) |

## 3. Is it historically accurate?

The place is measured: the cathedral, river, banks and bridges stand where map data puts them. The year is researched: the spire, the metal Pont au Double, the solid quay wall and the movable, brightly painted boxes all fit 1886.

Some things are invented. Merchants selling original paintings here are fiction, and the game says so. The people, the position of the stalls, the trees, the lamps and the weather are interpretation. No picture of this pavement in 1886 was found, so the view rests on photographs from about 1865 and 1899. Details: [ENVIRONMENT.md](../ENVIRONMENT.md).

## 4. What I need from you

**Your approval, or the changes you want.** Nothing else will be curated or painted before that. Your specification asks you to judge:

- Is it enjoyable, and does it feel like a cultural experience rather than a quiz?
- Is the Quai de Montebello recognizable, and is its layout convincing?
- Does it feel like walking? Is it beautiful?
- Are the paintings similar enough, and does the difficulty rise?
- Are the targets defensible, and do the explanations convince you?

**Four specific decisions**

1. **Your reference images.** `references/visual/` was empty, so the stalls follow your written description. Please add the four images, or confirm that the stalls are right as they are.
2. **The level 3 target.** Its evidence is adequate, not strong. The curation review names the painting and gives the reasons. Keep it, or replace the round?
3. **Signatures.** Some are readable when a player zooms in. Accept them, or avoid such works in the full game?
4. **Size.** One period weighs about 46 MB with three merchants. Four periods with five merchants each would come to roughly 300 MB, although a player loads only a few films at a time. Is that acceptable for your hosting?

## 5. Known limits

- Merchants 4 and 5 are planned on the map but not painted.
- The 1860, 1905 and 1914 images are concepts from one viewpoint.
- Remote analytics is not connected. No valuations or share cards exist.
- Tested in Chrome on a Mac only. Safari, Firefox and real phones have not been tried.
- The sound was measured (audible, not distorted, silent when off), but nobody has listened to it critically yet.
- No screen reader has been tried.
