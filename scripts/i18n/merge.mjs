// Puts the parts written by a translator into src/i18n/texts/<language>.json, in the order of the source.  node scripts/i18n/merge.mjs ru [part.json ...]   Later parts win.
import fs from 'node:fs'; import { p, readJson } from '../artworks/lib.mjs'; import { english, lines } from './source.mjs';
const [lang, ...parts] = process.argv.slice(2); const out = p(`src/i18n/texts/${lang}.json`); const en = english(); const all = {};
for (const f of [...(fs.existsSync(out) ? [out] : []), ...parts]) { const j = readJson(f); for (const [part, o] of Object.entries(j)) { all[part] ??= {}; for (const [k, v] of Object.entries(o)) all[part][k] = typeof v === 'object' && !Array.isArray(v) ? { ...all[part][k], ...v } : v; } }
const ordered = Object.fromEntries(Object.keys(en).map((part) => [part, Object.fromEntries([...Object.keys(en[part]), ...Object.keys(all[part] ?? {}).filter((k) => !(k in en[part]))].filter((k) => all[part]?.[k] !== undefined && !(part === 'artists' && all[part][k] === en.artists[k])).map((k) => [k, all[part][k]]))]));
fs.writeFileSync(out, lines(ordered)); console.log(out, Object.entries(ordered).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(', '));
