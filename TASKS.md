# Tasks

Last update: 30 December 2026.

## Now

**Phase 4: waiting for the owner's approval of the prototype.** Do not start Phase 5 or 6 before it is given. Review guide: [review/README.md](review/README.md).

## Done

**Phase 1, planning**
- [x] Project documents

**Phase 2, research infrastructure**
- [x] Route on the Quai de Montebello chosen, measured and mapped
- [x] Period research for 1860, 1886, 1905 and 1914
- [x] Museum sources and image policies checked
- [x] Scripts for fetching, building and validating the dataset

**Phase 3, vertical slice**
- [x] 18 paintings verified, three rounds curated
- [x] 1886 environment: opening view, three merchants, three walks, wide and tall versions
- [x] Complete core interaction, collection, saving, sound, settings, credits
- [x] Analytics events, without a provider
- [x] Unit tests, browser tests, dataset and asset validation
- [x] Review materials: screenshots, recording, contact sheets, curation review, map, reference sheet, concept sheet

## Blocked

| Blocker | Needs |
|---|---|
| Approval of the prototype | Owner |
| The four visual reference images are missing from `references/visual/` | Owner |
| Remote analytics provider | Owner's choice |
| Hosting, and license for the project itself | Owner's choice |

## After approval

**Phase 5, curation**
- [ ] 37 more rounds and 222 more paintings, two rounds per level in each chapter
- [ ] Decide on *Pont Neuf, Paris* as the level 3 target
- [ ] Read in full the National Gallery texts that were only seen as summaries
- [ ] Valuations where reliable sales exist

**Phase 6, environments**
- [ ] Merchants 4 and 5 for 1886
- [ ] 1860: men's clothing, scaffolding question
- [ ] 1905: openings in the quay wall, zinc lids, tram question
- [ ] 1914: openings in the quay wall, tram, women's clothing
- [ ] Historical transitions between chapters
- [ ] Reduce the size of the films

**Phase 7, game**
- [ ] Four chapters, final results, valuations, share cards, collection sorting and filters

**Phase 8, quality**
- [ ] Safari, Firefox, real phones, a screen reader
- [ ] Listening test for the sound

## Verified sources

Paintings: [LICENSES.md](LICENSES.md) and `references/curation/records/`. Place: section 13 of [quai-research.md](references/historical/quai-research.md). Rejected candidates and their reasons: [RESEARCH.md](RESEARCH.md).

## Notes for the next session

- The Metropolitan Museum's API refuses requests from here (403). Do not work around it.
- The Art Institute of Chicago served only 843-pixel images for two works. Check the pixel size before choosing a work.
- After changing `scene.js`, `styles.js` or `camera.js`, render, publish, and run the asset check again.
- `.cache/` is not in Git. It holds rendered films and museum downloads, and it can be rebuilt with the scripts.
