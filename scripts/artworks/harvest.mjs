// Collects every openly licensed painting that could belong to a chapter, with the museum's own exhibition and publication record.
// Output: .cache/pool/<chapter>.json, a working list for curation. Nothing here reaches the game.   node scripts/artworks/harvest.mjs
import { cached, csvRows, p, readJson, writeJson } from './lib.mjs'; import { RANGES } from './ranges.mjs';
const LAST_DEATH = 1955; // protected for 70 years after the artist's death, so free from the start of 2026
const free = (death) => Number.isFinite(death) && death > 1700 && death <= LAST_DEATH;
const inside = (begin, end) => Object.entries(RANGES).filter(([, [a, b]]) => begin >= a && end <= b && end - begin <= 8).map(([k]) => k);
const pool = Object.fromEntries(Object.keys(RANGES).map((k) => [k, []])); const add = (x) => { for (const c of inside(x.begin, x.end)) pool[c].push(x); };

// National Gallery of Art, Washington: open data on GitHub (CC0)
{
  const raw = 'https://raw.githubusercontent.com/NationalGalleryOfArt/opendata/main/data/'; const f = {}; for (const n of ['objects', 'constituents', 'objects_constituents', 'published_images', 'objects_text_entries']) f[n] = await cached(`nga/${n}.csv`, `${raw}${n}.csv`);
  const objects = await csvRows(f.objects, (r) => r.classification === 'Painting' && +r.beginyear >= 1828 && +r.endyear <= 1916); const ids = new Set(objects.map((o) => o.objectid));
  const [images, links, texts] = await Promise.all([csvRows(f.published_images, (r) => ids.has(r.depictstmsobjectid) && r.viewtype === 'primary' && r.openaccess === '1'), csvRows(f.objects_constituents, (r) => ids.has(r.objectid) && r.roletype === 'artist'), csvRows(f.objects_text_entries, (r) => ids.has(r.objectid))]);
  const people = new Map((await csvRows(f.constituents, () => true)).map((c) => [c.constituentid, c])); const by = (rows, key) => { const m = new Map(); for (const r of rows) (m.get(r[key]) ?? m.set(r[key], []).get(r[key])).push(r); return m; }; const im = by(images, 'depictstmsobjectid'), li = by(links, 'objectid'), tx = by(texts, 'objectid');
  for (const o of objects) {
    const i = im.get(o.objectid)?.[0], who = (li.get(o.objectid) ?? []).map((l) => people.get(l.constituentid)).filter(Boolean); if (!i || who.length !== 1 || !free(+who[0].endyear) || /^(after|follower|circle|attributed|style|manner|imitator)/i.test(o.attribution)) continue;
    const t = tx.get(o.objectid) ?? []; const list = (k) => t.filter((r) => r.texttype === k).sort((a, b) => +a.year - +b.year).map((r) => r.text.replace(/\s+/g, ' ').trim());
    add({ key: `nga-${o.objectid}`, source: 'nga', museum: 'National Gallery of Art, Washington', record: o.objectid, accession: o.accessionnum, creditLine: o.creditline, url: `https://www.nga.gov/artworks/${o.objectid}`, artist: who[0].forwarddisplayname, nationality: who[0].visualbrowsernationality, born: +who[0].beginyear, died: +who[0].endyear, title: o.title, date: o.displaydate, begin: +o.beginyear, end: +o.endyear, medium: o.medium, dimensions: o.dimensions.split('\n')[0].trim(), pixels: [+i.width, +i.height], thumb: `${i.iiifurl}/full/!400,400/0/default.jpg`, exhibitions: list('exhibition_history'), publications: list('bibliography').length, literature: list('bibliography').slice(0, 14).map((s) => s.slice(0, 200)), notes: [] });
  }
}
// Cleveland Museum of Art: open access API (CC0)
for (let skip = 0; ; skip += 100) {
  const f = await cached(`cma/pool-${skip}.json`, `https://openaccess-api.clevelandart.org/api/artworks/?type=Painting&cc0=1&has_image=1&created_after=1829&created_before=1915&limit=100&skip=${skip}`); const { data, info } = readJson(f);
  for (const o of data) {
    const c = o.creators?.filter((x) => x.role === 'artist' || !x.role) ?? []; const who = c[0]; if (c.length !== 1 || o.share_license_status !== 'CC0' || !free(+who.death_year) || !o.images?.print) continue;
    add({ key: `cma-${o.id}`, source: 'cma', museum: 'Cleveland Museum of Art', record: String(o.id), accession: o.accession_number, creditLine: o.creditline, image: o.images.print.url, url: o.url, artist: who.description.replace(/ \(.*$/, ''), nationality: (/\(([^,]+),/.exec(who.description) ?? [])[1] ?? o.culture?.[0], born: +who.birth_year, died: +who.death_year, title: o.title, date: o.creation_date, begin: o.creation_date_earliest, end: o.creation_date_latest, medium: o.technique, dimensions: o.measurements, pixels: [+o.images.print.width, +o.images.print.height], thumb: o.images.web?.url, exhibitions: (o.exhibitions?.current ?? []).map((e) => `${e.title}. ${e.description ?? ''}`.trim()).concat(o.exhibitions?.legacy ?? []), publications: o.citations?.length ?? 0, literature: (o.citations ?? []).slice(0, 14).map((x) => String(x.citation).replace(/\s+/g, ' ').slice(0, 200)), notes: [o.description, o.did_you_know].filter(Boolean).map((s) => s.replace(/<[^>]+>/g, '')) });
  }
  if (skip + 100 >= info.total) break;
}
for (const [k, list] of Object.entries(pool)) {
  list.sort((a, b) => a.artist.localeCompare(b.artist) || a.begin - b.begin); writeJson(p('.cache/pool', `${k}.json`), list);
  const count = (key) => Object.entries(list.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]); console.log(`\n${k}: ${list.length} paintings, ${new Set(list.map((x) => x.artist)).size} artists`, count('source').join(' ')); console.log(count('nationality').slice(0, 8).join(' ')); console.log(count('artist').slice(0, 45).map(([a, n]) => `${a} ${n}`).join(', '));
}
