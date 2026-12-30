# Tasks

Last update: 30 December 2026.

## Now

The full game is complete and online: <https://buildtounderstand.dev/ArtOnSiene/>. It waits for the owner's review: [review/README.md](review/README.md).

## Done

**Phases 1 to 3:** documents, research, playable prototype. **Phase 4:** the owner approved it on 30 December 2026 and asked for seven changes, all of them made ([PRD.md](PRD.md)).

**Phase 5, curation**
- [x] 40 rounds and 240 paintings, two rounds per level in each period
- [x] Every image looked at for names, frames and labels
- [x] Valuations: 221 estimates, 19 works without one

**Phase 6, environments**
- [x] 1860, 1886, 1905 and 1914 on one route, with five merchants each, wide and tall
- [x] Historical transitions between periods
- [x] Four different ways of painting the quay, asked for by the owner on 30 December 2026 ([DESIGN.md](DESIGN.md#the-four-hands))

**Phase 7, game**
- [x] Four periods, counter, introductions, final results, estimates, share cards, collection with sorting and filters
- [x] Three choices per period instead of five, asked for by the owner on 30 December 2026. All 40 rounds stay in play
- [x] Six languages, asked for by the owner on 30 December 2026: Russian, French, Spanish, German and Italian beside English, with a list on the first page and in the settings
- [x] Green and burgundy marks at the top, sharing for Telegram, WhatsApp, VK, Facebook, X and stories, links that show the score, the author's link on the first page, privacy inside the credits, asked for by the owner on 30 December 2026

**Phase 8, quality**
- [x] Dataset and asset validation, unit tests, browser tests in Chrome, fourteen screen sizes looked at by eye
- [x] Phones and tablets, asked for by the owner: touch, swipe, notches, both orientations, home screen, data saving ([DESIGN.md](DESIGN.md#phones-and-tablets))

**Phase 9, delivery**
- [x] Production build, documents, review materials
- [x] Published on GitHub Pages

## Not tested

- Safari and Firefox (the films open in the decoder that Safari uses)
- Real phones and tablets (only their screen sizes and touch, in Chrome)
- Screen readers (labels, focus and announcements are in place and checked by script)
- The sound, by ear
- The rounds, by an art historian
- How each network shows a shared result: the pages and pictures follow their rules and are checked by script, but nobody has posted one yet
- The translations, by native speakers. Titles without an established name in a language were translated plainly from the English

## Waiting for the owner

| Question | Until then |
|---|---|
| The reference images for `references/visual/` are missing | The stalls follow the written description |
| *Pont Neuf, Paris* as a target with adequate, not strong, evidence | It stays |
| Analytics provider | Nothing is sent anywhere |
| A license for the project itself | All rights reserved |

## Ideas, not started

- Smaller films for slow connections
- More sales for the 82 estimates that rest on a single one
- Read in full the sources and sales that were only seen as search summaries

## Notes for the next session

- The Metropolitan Museum, the Art Institute of Chicago, the Walters and Yale refuse requests from here (403). Do not work around it.
- Wikimedia allows only slow downloads. The scripts share one queue and wait when asked to (429).
- Wikidata sizes need their units, and its entries can be copies, watercolors or forgeries. `fetch.mjs` checks both.
- After changing `scene.js`, `styles.js` or `camera.js`, render, publish, and run the asset check again. All four periods take about 40 minutes.
- `.cache/` is not in Git. It holds rendered films and museum downloads, and it can be rebuilt with the scripts.
