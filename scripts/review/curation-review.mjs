// The curation review for the owner, generated from the dataset so that it cannot drift from it.  → review/CURATION-REVIEW.md, review/curation/<period>.md, review/curation/<round>.jpg
import fs from 'node:fs'; import os from 'node:os'; import sharp from 'sharp'; import { p, readJson } from '../artworks/lib.mjs';
const A = new Map(readJson(p('data/artworks.json')).artworks.map((a) => [a.id, a])), R = readJson(p('data/rounds.json')).rounds, C = readJson(p('data/chapters.json')).chapters, S = readJson(p('data/sources.json')), V = readJson(p('data/valuations.json')); const src = new Map(S.evidence.map((s) => [s.id, s]));
const OUT = p('review/curation'); fs.mkdirSync(OUT, { recursive: true }); const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s); const bullets = (x) => (Array.isArray(x) ? x : [x]).map((l) => `- ${l}`).join('\n'); const cap = (s) => s[0].toUpperCase() + s.slice(1);
const CW = 440, IH = 320, CAP = 86, GAP = 24, W = CW * 3 + GAP * 4, TOP = 84, H = TOP + (IH + CAP + GAP) * 2; const ids = (r) => [r.targetId, ...r.alternativeIds];
async function sheet(r) {
  const L = [], T = [`<text x="${GAP}" y="50" font-size="28">Level ${r.level}: ${esc(r.theme)}</text>`];
  for (const [i, id] of ids(r).entries()) {
    const a = A.get(id), x = GAP + (i % 3) * (CW + GAP), y = TOP + Math.floor(i / 3) * (IH + CAP + GAP); const b = await sharp(p('public', a.images.s.src)).resize(CW - 8, IH - 10, { fit: 'inside' }).toBuffer({ resolveWithObject: true }); const iy = y + IH - b.info.height - 4; L.push({ input: b.data, left: x + 4, top: iy }); if (!i) T.push(`<rect x="${x + 1}" y="${iy - 3}" width="${b.info.width + 6}" height="${b.info.height + 6}" fill="none" stroke="#6b2433" stroke-width="4"/>`);
    T.push(`<text x="${x + 4}" y="${y + IH + 24}" font-size="17">${esc(a.artist)}${i ? '' : '<tspan dx="12" fill="#6b2433">Target</tspan>'}</text><text x="${x + 4}" y="${y + IH + 46}" font-size="15" font-style="italic">${esc(clip(a.title, 52))}<tspan font-style="normal">, ${esc(a.date)}</tspan></text><text x="${x + 4}" y="${y + IH + 67}" font-size="13" fill="#5b5348">${esc(a.institution)}</text>`);
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#f4eddf' } }).composite([...L, { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Helvetica, Arial, sans-serif" fill="#2a2622">${T.join('')}</svg>`), left: 0, top: 0 }]).jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/${r.id}.jpg`);
}
let next = 0; await Promise.all(Array.from({ length: Math.min(3, os.cpus().length) }, async () => { while (next < R.length) await sheet(R[next++]); }));
const source = (s) => { const e = src.get(s); return `[${e.title}](${e.url.replace(/\(/g, '%28').replace(/\)/g, '%29')})${{ summary: ' (read as a search summary, not in full)', 'not opened': ' (not opened)' }[e.access] ?? ''}`; }; const own = (c) => R.filter((r) => r.chapterId === c.id).sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
for (const c of C) fs.writeFileSync(`${OUT}/${c.id}.md`, `# ${c.name}, ${c.dateRange.join('–')}

This page contains the answers. The marked painting on each sheet is the target.

**Introduction the player reads:** ${c.introduction.join(' ')}

${own(c).map((r) => { const t = A.get(r.targetId); return `## Level ${r.level}: ${r.theme}

![Six paintings](${r.id}.jpg)

**Target:** ${t.artist}, *${t.title}*, ${t.date}. Evidence: ${r.curation.evidenceStrength}. ${cap(r.curation.status)}.

**What the player reads:** ${r.significance}

**Documented**

${bullets(r.curation.documented)}

**Interpretation:** ${r.curation.interpretation}

**Closest rival:** ${r.curation.rivals}

**Similarity:** ${r.curation.similarity}

**Difficulty:** ${r.curation.difficulty}

**Sources:** ${r.sourceIds.map(source).join('; ')}

| Artist | Title and museum record | Date | Museum and number | Image license | Phrase in the game |
|---|---|---|---|---|---|
${ids(r).map((id) => { const a = A.get(id); return `| ${a.artist} (${a.artistBirth ?? '?'}–${a.artistDeath}) | [*${a.title}*](${a.objectUrl}) | ${a.date} | ${a.institution}, ${a.museumObjectId} | [${a.rights.reproductionLicence}](${a.rights.licenceEvidenceUrl}) | ${id === r.targetId ? '' : a.note} |`; }).join('\n')}
`; }).join('\n')}`);
const all = [...A.values()], deaths = all.map((a) => a.artistDeath), weak = R.filter((r) => r.curation.evidenceStrength !== 'strong'); const n = (f) => all.filter(f).length;
fs.writeFileSync(p('review/CURATION-REVIEW.md'), `# Curation review

For the project owner. These pages contain every answer and are not part of the game. They are generated from the dataset with \`npm run review:curation\`.

To judge the difficulty for yourself, play the game first.

| Period | Setting | Rounds | Paintings | Artists |
|---|---|---|---|---|
${C.map((c) => `| [${c.name}](curation/${c.id}.md) | ${c.settingYear} | ${own(c).length} | ${n((a) => a.chapterId === c.id)} | ${new Set(all.filter((a) => a.chapterId === c.id).map((a) => a.artistId)).size} |`).join('\n')}

A target means documented historical significance: exhibitions, criticism, scholarship or a clear step in the development of art. It never means better quality or a higher price.

## Worth a closer look

${weak.length ? `The evidence for these targets is adequate, not strong:\n\n${weak.map((r) => `- [${C.find((c) => c.id === r.chapterId).name}, level ${r.level}](curation/${r.chapterId}.md): ${A.get(r.targetId).artist}, *${A.get(r.targetId).title}*`).join('\n')}` : 'The evidence for every target is rated strong.'}

Some paintings carry a readable signature, which can help a player who zooms in. The signatures belong to the originals, so they were left as they are.

## Licenses in brief

The artists died between ${Math.min(...deaths)} and ${Math.max(...deaths)}, so all ${all.length} paintings are out of copyright where protection lasts 70 years after death. ${n((a) => a.rights.reproductionLicence === 'CC0 1.0')} images carry a CC0 dedication. ${n((a) => a.rights.reproductionLicence !== 'CC0 1.0')} are marked as public domain on Wikimedia Commons, and their museums allow free use of such images. The museums' own policies:

${S.institutions.map((i) => `- [${i.name}](${i.policyUrl}): ${i.policy}${i.repository ? `. Image files from ${i.repository}` : ''}`).join('\n')}

The museum records are in [references/curation/records](../references/curation/records).

## Values

${V.valuations.length} of ${all.length} paintings have an estimate, based on ${V.evidence.length} public sales. The others are shown as "Value not reliably estimable". Every sale and its source is in [data/valuations.json](../data/valuations.json).
`); console.log('review/CURATION-REVIEW.md,', C.length, 'period pages and', R.length, 'sheets');
