# Guide for coding agents

1. Read this file, then [TASKS.md](TASKS.md). Continue from the first open task.
2. **Stop at the approval checkpoint.** Until the owner explicitly approves the prototype, do not curate more paintings and do not produce the 1860, 1905 or 1914 environments. Concept images are the limit.

## Rules that are easy to break

- **Real paintings only.** No generated, recreated or placeholder works. An image needs a CC0 or equally clear license *from the museum*, and a record in `references/curation/records/`.
- **No answer before the choice.** File names are hashes. Alt text is a neutral description without artist, title or museum. Never put difficulty, price or a timer on screen.
- **Never call an alternative inferior.** The target is "recognized by history", not "better".
- **Facts and interpretation stay apart.** Every round lists `documented` and `interpretation` separately. If you did not open a source, say so.
- **2D only.** The game ships flat images and films. The 3D model in `scripts/environment/` is a drawing aid and must never reach the browser.
- **One route.** Every period uses `data/route.json`. Do not move the camera or the merchants for one period only.
- **No reference images in `public/`.** `npm run validate` fails on any unexpected file.
- **Museum servers:** go through `polite()` or `cached()` in `scripts/artworks/lib.mjs`. A 403 is final. Do not work around it; choose another source.
- **Privacy:** no names, emails, locations, device identifiers or fingerprints. Nothing goes to a remote service before the player agrees.

## Architecture

- `src/game/state.ts` holds one reducer: `intro → walking → merchant → choosing → reveal → walking … → summary`. Score and collection are always derived from `picks`, never stored.
- `src/game/playthrough.ts` turns a seed into a journey. The saved journey is the truth; the seed is only for reproduction.
- `src/game/storage.ts` rejects any save that does not fit the current dataset.
- `src/environment/Stage.tsx` plays the walk: stills below, walk films and idle loops above. It falls back to stills if a film stalls.
- `src/i18n/en.ts` holds every string. US spelling.
- `src/analytics/` is the only place that knows about providers.

## Pipelines

All scripts can be repeated safely and skip work that is already done.

```sh
npm run data:fetch        # museum records and images, cached in .cache/museum
npm run data:build        # curation.json + records → data/*.json and public/assets/artworks
npm run env:build         # scene model and brush strokes, cached in .cache/env
STOPS=3 npm run env:film  # stills and films, about 5 minutes
npm run env:publish       # copies them to public/ and writes data/environments.json
npm run env:concepts      # the four-period sheet
npm run review:map && npm run review:curation
npm run review:capture    # needs npm run preview in another terminal
```

Edit `scripts/artworks/curation.json` and `selection.json`, never `data/artworks.json` or `data/rounds.json`, which are generated.

## Before you commit

`npm run validate`, `npm test`, `npm run test:e2e`, then look at the screenshots in `test-results/layouts/`. Passing tests do not show whether a screen looks right. Update TASKS.md at every milestone.
