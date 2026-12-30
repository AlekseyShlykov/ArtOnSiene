# How a chapter is curated

The player walks along a Paris quay, sees four to six real paintings at a stall, and picks the one history came to remember. Each chapter needs ten rounds, two for each level from 1 to 5. A round is one target and five alternatives by six different artists.

The owner's rules are summarized in [PRD.md](../../PRD.md), and the ratings of evidence in [RESEARCH.md](../../RESEARCH.md).

## What makes a good round

- The six pictures belong together: one theme, similar kind of picture, similar shape, similar finish. Look at them on a contact sheet. If the target stands out for its subject, style, shape or sharpness alone, change the round.
- Level 1 is a friendly start: the target is visibly the most inventive picture. By level 5 the six are so close that only history separates them.
- The target has documented significance: important exhibitions, sustained scholarship, a role in a movement, influence. The museum's own exhibition and publication record is good evidence. Being in a museum, a famous name or a high price is not.
- No alternative has an equally strong claim. If one does, swap it.
- The target is not always the most famous artist. Mix well-known names with forgotten ones, and include women.
- Nothing that everybody knows from posters.
- Paintings only: no drawings, prints, sculpture, painted furniture or miniatures. No image with a frame, a color bar, a heavy tilt or black-and-white reproduction.
- Avoid pictures that would hurt or mislead a general audience: colonial caricature, sexualized children, sexual violence.

## Tools

```sh
node scripts/artworks/pool.mjs <chapter> --artists                 # who is available
node scripts/artworks/pool.mjs <chapter> --artist "Courbet|Corot"  # also --title --museum --min-pubs --source
node scripts/artworks/pool.mjs --show <key> <key>                  # exhibitions, literature, notes
node scripts/artworks/contact.mjs .cache/out/<name>.jpg <key> …    # contact sheet, at most 30; then look at it
node scripts/artworks/check-curation.mjs <chapter>                 # must pass
```

Titles in the pool are sometimes only a catalog label, so choose by looking. Previews are downloaded one at a time and politely, so shortlist from the text before you ask for a sheet. If a museum answers 403, leave that work out. Never fetch images in any other way.

For `commons` works the museum's page is in `url` when it is known. Their `date` text comes from Commons and is sometimes wider than the year in the list: trust the wider range.

## The file

`scripts/artworks/curation/<chapter>.json`

```json
{
  "chapter": "realism",
  "rounds": [
    {
      "id": "rea-l1-a", "level": 1, "theme": "Rural workers",
      "target": "nga-123", "alternatives": ["cma-1", "nga-2", "wd-Q3", "wd-Q4", "nga-5"],
      "significance": "One sentence, at most 130 characters, on why history remembers it.",
      "evidenceStrength": "strong",
      "documented": ["Facts, each traceable to a source below.", "At least two."],
      "interpretation": "What in the significance sentence is our own reading.",
      "sources": ["src-nga-od"],
      "similarity": "Why the six belong together.",
      "difficulty": "Why this level.",
      "rivals": "The alternative with the strongest claim, and why the target's is stronger."
    }
  ],
  "artworks": {
    "nga-123": { "neutral": "What can be seen, for a player who cannot see it. One sentence, no names, no title, no judgment.", "note": "One sentence, at most 130 characters: the single most interesting true thing about this painting.", "genre": "Rural life", "movement": "Barbizon School", "woman": true }
  },
  "sources": [ { "id": "src-nga-od", "title": "…", "url": "https://…", "access": "read" } ]
}
```

- `significance` is shown when the target is revealed. `note` is shown for every other painting, and the target needs one too.
- `woman` only when the artist was a woman. `title` and `date` only to correct the pool, and `artistName` only to fix a spelling. Give the reason in `correction`.
- Titles are shown in English. Give the title in its own language in `originalTitle` when you know it.
- `trim` cuts the photographer's background off an image: `[left, top, right, bottom]` in pixels of the file in `.cache/museum/images/`. Never cut into the painting.
- After choosing a work from Wikidata, run `fetch.mjs`. It refuses entries that are listed as copies, forgeries, watercolors or drawings. Its size and date are only as good as Wikidata, so compare them with the museum when something looks odd.
- Round ids use the prefixes `rea`, `imp`, `post`, `mod`, and end in `a` or `b`.
- Use `"src-nga-od"` for the National Gallery of Art's open data and `"src-cma-api"` for the Cleveland Museum of Art's API. Name other sources `src-<something>`. `access` is `read` only if you opened it yourself, `summary` if you saw only a search result.

## Writing

Plain American English, specific and concrete. A person, a place, a year, a thing you can see. No dashes, no semicolons, no "masterpiece", "iconic", "vibrant" or "captures". Never suggest that a painting is worse than another. Never state something you have not found in a source or seen in the picture. If you are not sure, write about what is visible.

Good: "Mocked at the Salon of 1874, it became a touchstone for how painting could show the modern city."
Good: "The men are dredging sand to keep the river open for barges."
