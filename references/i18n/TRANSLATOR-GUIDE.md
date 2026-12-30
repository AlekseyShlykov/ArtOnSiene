# Guide for translators

The game shows real paintings from 1830 to 1914 at stalls on a Paris quay. The player picks the one that history came to remember, then reads one sentence about it. The English texts are in `english.json`. Each language has one file, `src/i18n/texts/<language>.json`, with this shape:

```json
{ "chapters": { "realism": { "name": "…", "introduction": ["…", "…", "…"] } },
  "institutions": { "nga": { "name": "…", "policy": "…" } },
  "artists": { "claude-monet": "…" },
  "rounds": { "rea-l1-a": "…" },
  "artworks": { "cma-122351": { "title": "…", "alt": "…", "note": "…" } } }
```

`about`, `by`, `date` and `original` in the source are only there to help you. Do not copy them.

## What each text is

| Text | Where it appears | Limit |
|---|---|---|
| `introduction` | Three short sentences when a period begins | 125 characters each. Stay close to the length of the English: it must fit a small phone |
| `rounds` | Why history remembers the painting, shown after the choice | One sentence, 155 characters |
| `note` | One thing worth knowing about a painting, shown after the choice | One sentence, 140 characters |
| `alt` | Read aloud to blind players **before** the choice | One sentence, 190 characters |
| `title` | Title of the painting | 110 characters |
| `policy` | The museum's rule for its images. A phrase without a full stop. Keep "Creative Commons Zero (CC0)" and "Public Domain Mark" | 110 characters |

## Rules

1. **Say what the English says.** Add no fact, drop no fact, make no claim stronger or weaker. "Perhaps", "about", "according to" stay. If you believe that the English is wrong, translate it as it is and report it.
2. **Write as a good author of your language would,** not word for word. Short, calm and concrete, like a label in a good museum. No exclamation marks, no praise that is not in the English. Read each sentence once more without looking at the English.
3. **`alt` gives nothing away:** no artist, title, museum, place name or movement, and no hint about quality. Describe only what the English describes.
4. **Titles:** use the title under which the work is known in your language. If `original` is already in your language, use it. If no established title exists, translate the English plainly. Do not invent. A title is not put in quotation marks and has no full stop.
5. **Artists:** use the form of the name that is usual in your language, and the same form in every text. List an artist only if it differs from the English. In Russian, list all of them.
6. **Museums:** the name usual in your language with the city, or the museum's own name if it is not usually translated.
7. **Numbers** stay as digits where the English has digits, and as words where it has words, so that a script can compare them. Every digit in the English must be in your text, and no other. The one exception: inches become centimeters, taken from the size in `data/artworks.json`.
8. **Typography of your language:** real quotation marks and the typographic apostrophe ’, never the straight ' or ". French uses « » with no-break spaces (U+00A0) inside and before : ; ? !
9. Never call the other paintings worse, failed or forgotten. The game asks what history recognized, not what is better.

## Words that must match the interface

| English | ru | fr | es | de | it |
|---|---|---|---|---|---|
| masterpiece | шедевр | chef-d’œuvre | obra maestra | Meisterwerk | capolavoro |
| Romanticism and Realism | Романтизм и реализм | Romantisme et réalisme | Romanticismo y realismo | Romantik und Realismus | Romanticismo e realismo |
| Impressionism | Импрессионизм | Impressionnisme | Impresionismo | Impressionismus | Impressionismo |
| Post-Impressionism | Постимпрессионизм | Postimpressionnisme | Postimpresionismo | Postimpressionismus | Postimpressionismo |
| The Birth of Modernism | Рождение модернизма | La naissance de l’art moderne | El nacimiento del arte moderno | Die Geburt der Moderne | La nascita dell’arte moderna |
| the Salon (Paris exhibition) | Салон | le Salon | el Salón | der Salon | il Salon |

## How to work

Write your texts in parts of about 60 paintings, then merge and check:

```sh
node scripts/i18n/merge.mjs ru part-1.json part-2.json   # adds the parts to src/i18n/texts/ru.json
node scripts/i18n/check.mjs ru                           # lists every problem
```

After a change to an English text, `npm run validate` names the entries that need a new translation. Translate them, then run `npm run i18n:source`.
