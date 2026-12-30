// The English texts that translators work from. Writes references/i18n/english.json, which also shows later which translations are out of date.  npm run i18n:source
import fs from 'node:fs'; import { p, readJson } from '../artworks/lib.mjs';
export function english() {
  const A = readJson(p('data/artworks.json')).artworks, R = readJson(p('data/rounds.json')).rounds, C = readJson(p('data/chapters.json')).chapters, S = readJson(p('data/sources.json')).institutions; const by = new Map(A.map((a) => [a.id, a]));
  return {
    chapters: Object.fromEntries(C.map((c) => [c.id, { name: c.name, introduction: c.introduction }])),
    institutions: Object.fromEntries(S.map((s) => [s.id, { name: s.name, policy: s.policy }])),
    artists: Object.fromEntries(A.map((a) => [a.artistId, a.artist]).sort((a, b) => a[0].localeCompare(b[0]))),
    rounds: Object.fromEntries(R.map((r) => [r.id, { about: `${by.get(r.targetId).artist}, ${by.get(r.targetId).title}`, significance: r.significance }])),
    artworks: Object.fromEntries(R.flatMap((r) => [r.targetId, ...r.alternativeIds].map((id) => by.get(id))).map((a) => [a.id, { by: a.artistId, date: a.date, ...(a.originalTitle ? { original: a.originalTitle } : {}), title: a.title, alt: a.neutralDescription, note: a.note }])),
  };
}
/** One entry per line, so that a change to one text is a change to one line. */
export const lines = (o) => '{\n' + Object.entries(o).map(([k, v]) => ` ${JSON.stringify(k)}: ${typeof v !== 'object' ? JSON.stringify(v) : '{\n' + Object.entries(v).map(([i, x]) => `  ${JSON.stringify(i)}: ${JSON.stringify(x)}`).join(',\n') + '\n }'}`).join(',\n') + '\n}\n';
if (process.argv[1] === new URL(import.meta.url).pathname) { fs.mkdirSync(p('references/i18n'), { recursive: true }); fs.writeFileSync(p('references/i18n/english.json'), lines(english())); console.log('references/i18n/english.json written'); }
