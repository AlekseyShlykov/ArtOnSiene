// Search the candidate pool.
//   node scripts/artworks/pool.mjs <chapter>                       one line per painting, sorted by artist
//        --artist <regex>  --title <regex>  --museum <regex>  --min-pubs <n>  --source nga|cma|commons  --artists (only a tally of artists)
//   node scripts/artworks/pool.mjs --show <key> [<key> …]          everything known about these paintings, with exhibitions and literature
import { pathToFileURL } from 'node:url'; import { p, readJson } from './lib.mjs'; import { RANGES } from './ranges.mjs'; import { INST } from './institutions.mjs';
const MUSEUMS = new Set(Object.keys(INST)); // only museums with a checked image policy
const ICONIC = /starry night|water lil|nymph[eé]as|the scream|skrik|green line|gr[oø]nne stribe|dance class|sunflowers/i;
/** Commons adds markup to dates ("circa 1880 date QS:P571,…") and tracking to addresses. */
const plainDate = (d, year) => { const t = (d ?? '').replace(/\s*date QS:.*$/, '').replace(/^(circa|about) /i, 'c. ').replace(/^between (\d{4}) and (\d{4})$/i, '$1–$2').trim(); return /^(c\. )?\d{4}(–\d{4})?$/.test(t) ? t : String(year); };
/** True if the file page gives no year, or years that do not include the one in Wikidata. Such works are left out. */
const doubtful = (d, year) => { const t = (d ?? '').replace(/\s*date QS:.*$/, ''); if (/unknown/i.test(t)) return true; const y = [...t.matchAll(/\b1[789]\d\d\b/g)].map((m) => +m[0]); return y.length > 0 && (year < Math.min(...y) || year > Math.max(...y)); };
/** Candidates of one chapter from every source, without the works that the finished rounds already use. */
export function candidates(chapter) {
  const [a, b] = RANGES[chapter]; const taken = new Set(); const sel = readJson(p('scripts/artworks/selection.json')).artworks; for (const s of sel) taken.add(`${s.source}-${s.museumRecord}`);
  const own = readJson(p('.cache/pool', chapter + '.json'), []); const commons = readJson(p('.cache/pool/commons.json'), []).filter((x) => x.year >= a && x.year <= b && MUSEUMS.has(x.museumId) && !doubtful(x.date, x.year)).map((x) => ({ ...x, date: plainDate(x.date, x.year), image: x.image.split('?')[0], begin: x.year, end: x.year, record: x.inventory ?? x.key, url: x.urls[0] ?? x.page, publications: null, literature: [], notes: [], medium: '', dimensions: '' }));
  return [...own, ...commons].filter((x) => !taken.has(x.key));
}
const line = (x) => `${x.key} | ${x.artist} (${x.nationality ?? '?'}, ${x.born || '?'}–${x.died}) | ${x.title} | ${x.date || x.year} | ${x.museum.replace(/,.*$/, '')} | ${x.pixels?.join('×')}${x.publications ? ` | ${x.publications} publications, ${x.exhibitions.length} exhibitions` : ''}${ICONIC.test(x.title) ? ' | ICONIC?' : ''}`;
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2); const opt = (n) => { const i = args.indexOf('--' + n); return i < 0 ? null : (args[i + 1] ?? ''); };
  if (args[0] === '--show') { for (const k of args.slice(1)) { const x = Object.keys(RANGES).flatMap(candidates).find((y) => y.key === k); console.log(x ? JSON.stringify({ ...x, thumb: undefined, sha1: undefined }, null, 1) : `${k}: not in the pool`); } } else {
    let l = candidates(args[0]); const re = (n, f) => { const v = opt(n); if (v) l = l.filter((x) => new RegExp(v, 'i').test(f(x) ?? '')); }; re('artist', (x) => x.artist); re('title', (x) => x.title); re('museum', (x) => x.museum); re('source', (x) => x.source); if (opt('min-pubs')) l = l.filter((x) => (x.publications ?? 0) >= +opt('min-pubs'));
    if (args.includes('--artists')) { const m = {}; for (const x of l) m[x.artist] = (m[x.artist] ?? 0) + 1; console.log(Object.entries(m).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(', ')); } else l.sort((x, y) => x.artist.localeCompare(y.artist) || x.begin - y.begin).forEach((x) => console.log(line(x)));
    console.log(`${l.length} paintings`);
  }
}
