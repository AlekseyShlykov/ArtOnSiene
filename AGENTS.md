# Guide for coding agents

1. Read this file, then [TASKS.md](TASKS.md). Continue from the first open task.
2. The owner approved the prototype on 30 December 2026 and asked for the full game. The checkpoint is behind us.
3. The owner wants **few words and few clicks**: no subtitle on the opening page, one phrase per painting, three sentences per period, three choices per period (`CHOICES_PER_CHAPTER` in `src/game/playthrough.ts`; the tests follow it), and no step between arriving at a stall and seeing its paintings. Do not bring them back.

## Rules that are easy to break

- **Real paintings only.** No generated, recreated or placeholder works. An image needs a CC0 or public domain mark, a museum whose own policy allows free use (`scripts/artworks/institutions.mjs`), and a record in `references/curation/records/`.
- **No answer before the choice.** File names are hashes. Alt text is a neutral description without artist, title or museum. Never put difficulty, price or a timer on screen.
- **Prices only at the very end.** A painting without documented sales is "not reliably estimable", never zero. Do not invent a sale, a price or a source.
- **Never call an alternative inferior.** The target is "recognized by history", not "better".
- **Facts and interpretation stay apart.** Every round lists `documented` and `interpretation` separately. If you did not open a source, say so.
- **2D only.** The game ships flat images and films. The 3D model in `scripts/environment/` is a drawing aid and must never reach the browser.
- **Phones first.** Every screen must work by touch, upright and sideways, down to 320 pixels wide. The rule for "upright" is written twice, in `main.css` and in `App.tsx`; change both.
- **One route.** Every period uses `data/route.json`. Do not move the camera or the merchants for one period only.
- **No reference images in `public/`.** `npm run validate` fails on any unexpected file.
- **Museum servers:** go through `polite()` or `cached()` in `scripts/artworks/lib.mjs`. A 403 is final. Do not work around it; choose another source.
- **Privacy:** no names, emails, locations, device identifiers or fingerprints. Nothing goes to a remote service before the player agrees.

## Architecture

- `src/game/state.ts` holds one reducer: `intro → walking → choosing → reveal → walking … → summary → intro … → results`. Score and collection are always derived from `picks`, never stored.
- `src/game/playthrough.ts` turns a seed into a journey. The saved journey is the truth; the seed is only for reproduction.
- `src/game/storage.ts` rejects any save that does not fit the current dataset.
- `src/environment/Stage.tsx` plays the walk: stills below, walk films and idle loops above. It falls back to stills if a film stalls.
- `src/game/results.ts` computes the final page: score, chance, title, estimate. `src/utils/share.ts` draws the result card on a local canvas and holds the links to the networks.
- **Shared links.** `vite.config.ts` writes one small page for every score in every language (`r/ru-9/`), because networks read the title and picture from the page itself and the game has no server. Its pictures are in `public/assets/share/`. After changing the number of choices, the name of the game, a collector's title, the score or the invitation, run `npm run env:share`; the unit tests fail until then.
- `src/i18n/en.ts` holds every string of the interface. US spelling. `ru`, `fr`, `es`, `de` and `it` have the same shape. `src/i18n/texts/<language>.json` holds the translated texts of the dataset. The game downloads only the language in use, and `translate()` in `src/game/data.ts` swaps the texts. Ids, pictures, order and answers never change with the language.
- `src/analytics/` is the only place that knows about providers.

## Pipelines

All scripts can be repeated safely and skip work that is already done.

```sh
npm run data:fetch        # museum records and images of every curated work, cached in .cache/museum
npm run data:build        # curation files + records + valuations → data/*.json and public/assets/artworks
node scripts/artworks/rates.mjs --write   # after adding sales: converts their prices to dollars
npm run env:build         # scene model and brush strokes, cached in .cache/env
npm run env:film          # stills and films of all four periods, about 40 minutes
npm run env:publish       # copies them to public/ and writes data/environments.json
npm run env:og            # the picture shown with links to the game
npm run env:share         # the pictures shown with links to a result, 78 of them, 15 seconds
npm run review:map && npm run review:curation
npm run review:capture    # needs npm run preview in another terminal
```

Edit the files in `scripts/artworks/curation/` and `scripts/artworks/valuations/`, never `data/*.json`, which are generated (except `data/route.json`). How to choose works and write about them: [CURATOR-GUIDE.md](references/curation/CURATOR-GUIDE.md) and [VALUATION-GUIDE.md](references/curation/VALUATION-GUIDE.md). To find candidates, run `harvest.mjs` and `harvest-commons.mjs` once, then search with `pool.mjs`, look with `contact.mjs` and check with `check-curation.mjs`.

**Languages.** After any change to an English text of the dataset: `npm run data:build`, `npm run i18n:source`, then translate the same text in all five files. `npm run validate` fails until that is done. Rules and glossary: [TRANSLATOR-GUIDE.md](references/i18n/TRANSLATOR-GUIDE.md). `node scripts/i18n/merge.mjs <language> part.json` puts new parts into a file. Every text must fit the smallest phones, upright and sideways; `tests/e2e/languages.spec.ts` checks this with the longest texts of each language.

## Before you commit

`npm run validate`, `npm test`, `npm run test:e2e`, then look at the screenshots in `test-results/layouts/` and `test-results/languages/`. Passing tests do not show whether a screen looks right. Update TASKS.md at every milestone.
