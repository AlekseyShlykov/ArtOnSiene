# Before They Were Masterpieces

*Can you recognize a masterpiece before the world does?*

A browser game. You walk along the Quai de Montebello in Paris, stop at the merchants' stalls, and choose the painting that you think history will remember. All the paintings are real.

**Status: prototype, waiting for the owner's approval.** One of four periods (Impressionism, 1886) is playable, with three of its five merchants, three rounds and 18 paintings. The work that follows approval is listed in [TASKS.md](TASKS.md).

## Run it

You need Node 22 or later. The tests also need Google Chrome.

```sh
npm install
npm run build
npm run preview      # then open http://localhost:4173
```

For development, use `npm run dev`. In that mode, analytics events are printed to the browser console.

## Check it

| Command | What it checks |
|---|---|
| `npm run validate` | Dataset rules, licensing records, and that every image and film exists at its stated size |
| `npm test` | Randomization, scoring, saving, analytics, layout of the paintings |
| `npm run test:e2e` | The whole game in Chrome: full walk, reloads, keyboard, reduced motion, sound, six screen sizes, hosting in a subdirectory |

`node scripts/validate/validate-dataset.mjs --full` applies the targets of the finished game. It fails today, as it should: 3 of 40 rounds exist.

## Review it

Start with [review/README.md](review/README.md).

## Put it online

`npm run build` writes a static site to `dist/` (about 70 MB, mostly the walk films and paintings). It needs no server code and works at the root of a domain or in any subdirectory. The host must support HTTP range requests so that the films play in Safari.

Nothing has been published yet.

## Where things are

| Folder | Contents |
|---|---|
| `src/` | The game (React and TypeScript) |
| `data/` | Paintings, rounds, chapters, route and environments as JSON |
| `public/assets/` | Images and films that ship with the game |
| `scripts/artworks/` | Museum research, downloads and dataset building |
| `scripts/environment/` | The painting studio that produces the quay |
| `scripts/review/`, `scripts/validate/` | Review materials and checks |
| `references/` | Research notes, museum records and maps. Never shipped |
| `review/` | Materials for the owner's review. Never shipped |

More: [PRD](PRD.md), [design](DESIGN.md), [environment](ENVIRONMENT.md), [research](RESEARCH.md), [licenses](LICENSES.md), [analytics](ANALYTICS.md), [guide for coding agents](AGENTS.md).
