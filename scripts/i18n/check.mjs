// Checks translations.  node scripts/i18n/check.mjs [language ...]
import fs from 'node:fs'; import { p, readJson } from '../artworks/lib.mjs'; import { english, lines } from './source.mjs'; import { LANGUAGES, problems } from './rules.mjs';
let failed = false; const say = (what, bad) => { if (bad.length) { failed = true; console.error(`${what}: ${bad.length} problems`); bad.forEach((b) => console.error(' -', b)); } else console.log(`${what}: in order`); };
const en = english(); const only = process.argv.slice(2);
if (!only.length) { const kept = readJson(p('references/i18n/english.json')); const old = []; for (const part of Object.keys(en)) for (const k of new Set([...Object.keys(en[part]), ...Object.keys(kept[part] ?? {})])) if (JSON.stringify(en[part][k]) !== JSON.stringify(kept[part]?.[k])) old.push(`${part}.${k} has changed since it was translated. Translate it again, then run npm run i18n:source`); say('English source', old); }
for (const l of only.length ? only : LANGUAGES) { const f = p(`src/i18n/texts/${l}.json`); if (!fs.existsSync(f)) { say(l, ['no file']); continue; } const raw = fs.readFileSync(f, 'utf8'); const tr = JSON.parse(raw); say(l, problems(l, en, tr)); if (raw !== lines(tr)) console.log(`${l}: (formatting differs; node scripts/i18n/merge.mjs ${l} rewrites it)`); }
process.exit(failed ? 1 : 0);
