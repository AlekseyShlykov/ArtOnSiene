// Contact sheets and the curation review document, generated from the dataset so that they cannot drift from it.  → review/contact-sheet-*.jpg, review/blind-sheet-*.jpg, review/CURATION-REVIEW.md
import fs from 'node:fs'; import sharp from 'sharp'; import { p, readJson } from '../artworks/lib.mjs';
const A = new Map(readJson(p('data/artworks.json')).artworks.map((a) => [a.id, a])), R = readJson(p('data/rounds.json')).rounds, S = readJson(p('data/sources.json')); const src = new Map(S.evidence.map((s) => [s.id, s])); const LEVEL = { 1: 'Introductory', 3: 'Intermediate', 5: 'Expert' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const CW = 640, IH = 460, cap = 132, gap = 36, W = CW * 3 + gap * 4, top = 140, H = top + (IH + cap + gap) * 2;
async function sheet(r, blind) { const ids = [r.targetId, ...r.alternativeIds].sort((a, b) => A.get(a).images.m.src.localeCompare(A.get(b).images.m.src)); const L = [], T = [`<text x="${gap}" y="62" font-size="38">${blind ? 'Which painting will stand the test of time?' : `Level ${r.level}, ${LEVEL[r.level]}: ${esc(r.theme)}`}</text>`, `<text x="${gap}" y="102" font-size="21" fill="#5b5348">${blind ? `Level ${r.level}. No names, no answer. Try it before you open the labeled sheet.` : 'The marked painting is the target. In the game, four to six of these are shown in random order without any names.'}</text>`];
  for (const [i, id] of ids.entries()) { const a = A.get(id), x = gap + (i % 3) * (CW + gap), y = top + Math.floor(i / 3) * (IH + cap + gap); const b = await sharp(p('public', a.images.m.src)).resize(CW, IH - 12, { fit: 'inside' }).toBuffer({ resolveWithObject: true }); const iy = y + IH - b.info.height - 6; L.push({ input: b.data, left: x + 6, top: iy }); const hit = !blind && id === r.targetId; if (hit) T.push(`<rect x="${x + 1}" y="${iy - 5}" width="${b.info.width + 10}" height="${b.info.height + 10}" fill="none" stroke="#7a2834" stroke-width="5"/>`);
    if (blind) T.push(`<text x="${x + 6}" y="${y + IH + 36}" font-size="26">${'ABCDEF'[i]}</text>`); else T.push(`<text x="${x + 6}" y="${y + IH + 34}" font-size="23">${esc(a.artist)}${hit ? '<tspan dx="16" fill="#7a2834">Target</tspan>' : ''}</text><text x="${x + 6}" y="${y + IH + 62}" font-size="20" font-style="italic">${esc(clip(a.title, 58))}<tspan font-style="normal">, ${esc(a.date)}</tspan></text><text x="${x + 6}" y="${y + IH + 90}" font-size="18" fill="#5b5348">${esc(a.institution)}, ${esc(a.museumObjectId)}</text><text x="${x + 6}" y="${y + IH + 115}" font-size="18" fill="#5b5348">${esc(a.dimensions)} · image ${esc(a.rights.reproductionLicence)} · ${id}</text>`); }
  const f = `review/${blind ? 'blind' : 'contact'}-sheet-level-${r.level}.jpg`; await sharp({ create: { width: W, height: H, channels: 3, background: '#f4eddf' } }).composite([...L, { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Georgia, serif" fill="#2a2622">${T.join('')}</svg>`), left: 0, top: 0 }]).jpeg({ quality: 88 }).toFile(p(f)); return ids; }
const orders = await Promise.all(R.map(async (r) => { await sheet(r, true); return sheet(r, false); })); const bullets = (x) => (Array.isArray(x) ? x : [x]).map((l) => `- ${l}`).join('\n');
const md = `# Curation review: three prototype rounds

For the project owner. This file contains every answer and is not part of the game. It is generated from the dataset with \`npm run review:curation\`.

To judge the difficulty for yourself, look at the blind sheets first: [level 1](blind-sheet-level-1.jpg), [level 3](blind-sheet-level-3.jpg), [level 5](blind-sheet-level-5.jpg).

## What needs your decision

1. **Are the three targets defensible?** Two rest on strong evidence. The level 3 target, *Pont Neuf, Paris*, rests on evidence rated only adequate.
2. **Are the six paintings in each round similar enough**, and does the difficulty rise from one round to the next?
3. **Are signatures acceptable?** Some paintings carry a readable signature, which can help a player who zooms in. They are part of the originals, so they were left as they are.
4. **Do the explanations convince you?** They are quoted below exactly as the player reads them.

A target here means documented historical significance: exhibitions, criticism, scholarship or a clear step in the development of art. It never means better quality or a higher price.

| Round | Target | Evidence |
|---|---|---|
${R.map((r) => `| Level ${r.level}, ${r.theme} | ${A.get(r.targetId).artist}, *${A.get(r.targetId).title}* | ${r.curation.evidenceStrength[0].toUpperCase() + r.curation.evidenceStrength.slice(1)} |`).join('\n')}

${R.map((r, k) => { const t = A.get(r.targetId); return `## Level ${r.level}, ${LEVEL[r.level].toLowerCase()}: ${r.theme}

![Contact sheet](contact-sheet-level-${r.level}.jpg)

**Target:** ${t.artist}, *${t.title}*, ${t.date}.

**What the player reads:** "${r.significance}"

**Documented**

${bullets(r.curation.documented)}

**Interpretation:** ${r.curation.interpretation}

**Closest rival:** ${r.curation.rivals}

**Similarity:** ${r.curation.similarity}

**Difficulty:** ${r.curation.difficulty}

**Evidence sources:** ${r.sourceIds.map((s) => { const e = src.get(s); return `[${e.title}](${e.url.replace(/\(/g, '%28').replace(/\)/g, '%29')})${e.access === 'summary' ? ' (read as a search summary, not in full)' : ''}`; }).join('; ')}

| | Artist | Title and museum record | Date | Museum and number | Image rights |
|---|---|---|---|---|---|
${orders[k].map((id) => { const a = A.get(id); return `| ${id === r.targetId ? '**Target**' : ''} | ${a.artist} (${a.artistBirth}–${a.artistDeath}) | [*${a.title}*](${a.objectUrl}) | ${a.date} | ${a.institution}, ${a.museumObjectId} | ${a.rights.reproductionLicence}: ${a.rights.recordEvidence} |`; }).join('\n')}

**Notes shown when a player chooses an alternative**

${r.alternativeIds.map((id) => `- ${A.get(id).artist}, *${A.get(id).title}*: "${A.get(id).note}"`).join('\n')}
`; }).join('\n')}
## Licensing in brief

The artists died between ${Math.min(...[...A.values()].map((a) => a.artistDeath))} and ${Math.max(...[...A.values()].map((a) => a.artistDeath))}, so all 18 paintings are out of copyright where protection lasts 70 years after death. All 18 images carry a CC0 dedication from the holding museum. Policy pages, checked on 30 December 2026:

${S.institutions.map((i) => `- [${i.name}](${i.policyUrl}): ${i.policy}${i.repository ? `. The image file itself came from Wikimedia Commons` : ''}`).join('\n')}

Full records are in [references/curation/records](../references/curation/records), and the longer notes are in [significance-notes.md](../references/curation/significance-notes.md).
`; fs.writeFileSync(p('review/CURATION-REVIEW.md'), md); console.log('review/CURATION-REVIEW.md and', R.length * 2, 'sheets');
