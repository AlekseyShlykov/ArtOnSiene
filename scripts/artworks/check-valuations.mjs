// Checks one file of estimates against the works of the given chapters.   node scripts/artworks/check-valuations.mjs <name> <chapter> …
import { p, readJson } from './lib.mjs'; import { validateValuations } from './valuation-rules.mjs';
const [name, ...chapters] = process.argv.slice(2); const file = p('scripts/artworks/valuations', name + '.json'); const v = readJson(file); if (!v) { console.error('missing', file); process.exit(1); }
const ids = chapters.flatMap((c) => (readJson(p('scripts/artworks/curation', c + '.json'))?.rounds ?? []).flatMap((r) => [r.target, ...r.alternatives])); const bad = validateValuations(v, ids);
if (bad.length) { console.error(`${name}: ${bad.length} problems`); bad.slice(0, 50).forEach((b) => console.error(' -', b)); process.exit(1); } console.log(`${name}: ${v.valuations.length} estimates from ${v.evidence.length} sales, ${v.missing.length} without one. All checks passed.`);
