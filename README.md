# Before They Were Masterpieces

A browser game. You walk along the Quai de Montebello in Paris in 1860, 1886, 1905 and 1914, stop at the merchants' stalls, and choose the painting that you think history will remember. All the paintings are real.

**Play:** <https://buildtounderstand.dev/ArtOnSiene/>, on a computer, a tablet or a phone.

**Status:** complete. What has not been tested is listed in [TASKS.md](TASKS.md).

| | |
|---|---|
| Periods | 4, with 3 choices each |
| Rounds | 40 prepared, 12 in one journey |
| Paintings | 240, from 13 museums |
| One journey | About 10 minutes, saved after every choice |
| Languages | English, Russian, French, Spanish, German, Italian |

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
| `npm run validate` | Dataset rules, licensing records, that every image and film exists at its stated size, and that every translation is complete and up to date |
| `npm test` | Randomization, scoring, saving, results, analytics, layout of the paintings |
| `npm run test:e2e` | The whole game in Chrome: full journey, reloads, keyboard, reduced motion, sound, touch, fourteen screen sizes from a small phone to a wide monitor, every language with its longest texts, hosting in a subdirectory |

## Put it online

The game is a static site and works in any subdirectory. Every push to `main` checks the data, runs the unit tests and publishes it on GitHub Pages ([pages.yml](.github/workflows/pages.yml)). The address is filled in by itself, also in link previews and on the result card.

In a copy of the repository, first open **Settings → Pages**, set **Source** to **GitHub Actions**, then open **Actions → Pages** and press **Run workflow**.

**Size.** The site is about 325 MB, mostly films and paintings, and a player loads only what they reach. A whole journey is about 80 MB on a wide screen and 55 MB on a phone. GitHub Pages has a [soft limit of 100 GB a month](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), which is roughly 1,250 to 1,800 whole journeys.

**Another host.** Build with the address of the site, `VITE_PUBLIC_URL=https://your-site.example npm run build`, and upload `dist/`. The host must support HTTP range requests, so that the films play in Safari.

Analytics is off until you choose a provider: [ANALYTICS.md](ANALYTICS.md).

**Sharing.** A link to a result looks like `/r/ru-9/`: Russian, 9 of 12. Networks show it with its own picture, and whoever opens it arrives at the game. This needs `VITE_PUBLIC_URL`, which GitHub Pages fills in by itself.

## Where things are

| Folder | Contents |
|---|---|
| `src/` | The game (React and TypeScript) |
| `data/` | Paintings, rounds, chapters, route, environments and price evidence as JSON |
| `src/i18n/` | All texts of the interface, and the translations of the dataset |
| `public/assets/` | Images and films that ship with the game |
| `scripts/artworks/` | Museum research, downloads, valuations and dataset building |
| `scripts/environment/` | The painting studio that produces the quay |
| `scripts/review/`, `scripts/validate/` | Review materials and checks |
| `references/` | Research notes, museum records and maps. Never shipped |
| `review/` | Materials for the owner's review. Never shipped. **Contains the answers** |

More: [PRD](PRD.md), [design](DESIGN.md), [environment](ENVIRONMENT.md), [research](RESEARCH.md), [licenses](LICENSES.md), [analytics](ANALYTICS.md), [guide for coding agents](AGENTS.md).

Created by Alex Shlykov, [buildtounderstand.dev](https://buildtounderstand.dev/).
