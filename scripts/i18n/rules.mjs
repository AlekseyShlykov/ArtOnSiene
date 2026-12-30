// What a translation must satisfy. Used by check.mjs while translating and by `npm run validate`.
export const LANGUAGES = ['ru', 'fr', 'es', 'de', 'it'];
export const LIMIT = { title: 110, alt: 190, note: 140, significance: 155, sentence: 125 };
const sentences = (s) => (s.replace(/(\p{Lu}|\b(?:c|h|ca|St|Dr|Nr|Mr|Mme|Jh|v|n|d|u|a|z|B)|\d)\.(?=\s)/gu, '$1').match(/[.!?…](?=[»”“"’]?(\s|$))/g) ?? []).length;
const digits = (s) => [...s.matchAll(/\d+/g)].map((m) => m[0]).sort().join(' ');
/** Inches become centimeters in every other language: the same count of numbers, each within 8% of the true value. */
const metric = (from, s) => { const inch = [...from.matchAll(/\d+/g)].map((m) => m[0] * 2.54), cm = [...s.matchAll(/\d+/g)].map((m) => +m[0]); return /cm|см/.test(s) && inch.length === cm.length && inch.every((x, i) => Math.abs(cm[i] / x - 1) < 0.08); };
const last = (name) => name.split(' ').at(-1);
/** Returns a list of problems. `en` is the English source, `tr` the translation. */
export function problems(lang, en, tr) {
  const bad = []; const same = (part) => { const a = Object.keys(en[part]), b = new Set(Object.keys(tr[part] ?? {})); for (const k of a) if (!b.has(k)) bad.push(`${part}.${k}: missing`); for (const k of b) if (!(k in en[part])) bad.push(`${part}.${k}: unknown`); };
  for (const part of ['chapters', 'institutions', 'rounds', 'artworks']) same(part); for (const k of Object.keys(tr.artists ?? {})) if (!(k in en.artists)) bad.push(`artists.${k}: unknown`); if (lang === 'ru') for (const k of Object.keys(en.artists)) if (!tr.artists?.[k]) bad.push(`artists.${k}: missing`);
  const text = (where, s, max, from, one) => {
    if (typeof s !== 'string' || !s.trim()) { bad.push(`${where}: empty`); return; } if (s !== s.trim() || /\s{2,}/.test(s)) bad.push(`${where}: stray spaces`); if (s.length > max) bad.push(`${where}: ${s.length} characters, at most ${max}: ${s}`);
    if (/["']/.test(s)) bad.push(`${where}: straight quotation mark or apostrophe: ${s}`); if (s === from && from.split(' ').length > 3) bad.push(`${where}: not translated: ${s}`); if (/\binch/.test(from) ? !metric(from, s) : digits(s) !== digits(from)) bad.push(`${where}: numbers differ: "${from}" / "${s}"`); if (one && sentences(s) !== 1) bad.push(`${where}: must be one sentence ending with a full stop: ${s}`);
    if (lang === 'ru' && !/[а-яё]/i.test(s)) bad.push(`${where}: not Russian: ${s}`); if (lang !== 'ru' && /[а-яё]/i.test(s)) bad.push(`${where}: Cyrillic letters: ${s}`); if (/\b(masterpiece|recognized)\b/i.test(s)) bad.push(`${where}: English word: ${s}`);
  };
  for (const [k, c] of Object.entries(tr.chapters ?? {})) if (en.chapters[k]) { text(`${k}.name`, c.name, 40, ''); if (c.introduction?.length !== 3) bad.push(`${k}: three sentences are needed`); else c.introduction.forEach((s, i) => text(`${k}.introduction ${i + 1}`, s, LIMIT.sentence, en.chapters[k].introduction[i], true)); }
  for (const [k, m] of Object.entries(tr.institutions ?? {})) if (en.institutions[k]) { if (!m.name?.trim()) bad.push(`${k}: name`); text(`${k}.policy`, m.policy, 110, en.institutions[k].policy); if (/\.$/.test(m.policy)) bad.push(`${k}.policy: no full stop at the end`); }
  for (const [k, s] of Object.entries(tr.rounds ?? {})) if (en.rounds[k]) text(`rounds.${k}`, s, LIMIT.significance, en.rounds[k].significance, true);
  for (const [k, a] of Object.entries(tr.artworks ?? {})) { const e = en.artworks[k]; if (!e) continue; text(`${k}.title`, a.title, LIMIT.title, e.title); text(`${k}.alt`, a.alt, LIMIT.alt, e.alt, true); text(`${k}.note`, a.note, LIMIT.note, e.note, true); if (!a.alt) continue;
    // The description is read out before the choice, so it must not give away the artist or a name from the title.
    const names = [last(en.artists[e.by]), last(tr.artists?.[e.by] ?? en.artists[e.by])]; if (lang !== 'de') names.push(...(a.title ?? '').split(/[^\p{L}]+/u).slice(1).filter((w) => w.length > 4 && /^\p{Lu}/u.test(w))); for (const w of names) if (w.length > 3 && a.alt.toLowerCase().includes(w.toLowerCase())) bad.push(`${k}.alt: gives away "${w}"`); }
  return bad;
}
