import { afterAll, describe, expect, it, vi } from 'vitest';
import { artwork, artworks, chapters, institutions, rounds } from '../../src/game/data';
import { money } from '../../src/game/results';
import { DEFAULT_PREFS, loadPrefs, PREFS_KEY, useStore } from '../../src/game/storage';
import { lang, LANGUAGES, localDate, setLanguage, t, type Lang } from '../../src/i18n';
import { en } from '../../src/i18n/en';
import { titleIndex } from '../../src/game/titles';
import { message, networks, resultUrl } from '../../src/utils/share';
import { JOURNEY } from '../../src/utils/result-pages';
import type { Results } from '../../src/game/results';
import drawn from '../../references/i18n/share-images.json';
const others = Object.keys(LANGUAGES).filter((l) => l !== 'en') as Exclude<Lang, 'en'>[];
afterAll(async () => void (await setLanguage('en')));
/** Every text of a language, with the place where it stands. Functions are called with a small and a larger number. */
const leaves = (x: unknown, at = ''): [string, string][] => (typeof x === 'string' ? [[at, x]] : typeof x === 'function' ? [[at, `${(x as (...a: number[]) => string)(2, 7)} ${(x as (...a: number[]) => string)(5, 5)}`]] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k)) : []);
/** Names, addresses and words that really are the same in both languages. */
const SAME = /^(locale|money|credits\.(author|site|siteName|title)|intro\.place|(settings|results)\.(volume|title|credits)|share\.(portrait|story)|privacy\.title|hud\.collection|date\.reworked)/;
describe.each(others)('%s', (code) => {
  it('has every string, none of them left in English', async () => {
    expect(await setLanguage(code)).toBe(true); expect(lang).toBe(code); const mine = new Map(leaves(t)), english = leaves(en); expect([...mine.keys()].filter((k) => !english.some(([e]) => e === k)), 'only the remark that this is a translation is extra').toEqual(['credits.method.3']);
    for (const [k, v] of english) { if (k === 'money.billion' && t.money.billion === null) continue; expect(mine.get(k), k).toBeTruthy(); if (!SAME.test(k) && `${code} ${k}` !== 'fr collection.date') expect(mine.get(k), k).not.toBe(v); expect(mine.get(k)!.replace(/http\S+/g, ''), k).not.toMatch(/undefined|NaN|\s{2}|['"]/); }
  });
  it('changes the texts of the dataset and nothing else', async () => {
    await setLanguage('en'); const before = { artworks, rounds, chapters, institutions }; await setLanguage(code);
    expect(artworks.map((a) => [a.id, a.artistId, a.yearEnd, a.images, a.objectUrl, a.valuationId])).toEqual(before.artworks.map((a) => [a.id, a.artistId, a.yearEnd, a.images, a.objectUrl, a.valuationId])); expect(rounds.map((r) => [r.id, r.targetId, r.alternativeIds, r.level])).toEqual(before.rounds.map((r) => [r.id, r.targetId, r.alternativeIds, r.level])); expect(chapters.map((c) => [c.id, c.settingYear, c.roundIds])).toEqual(before.chapters.map((c) => [c.id, c.settingYear, c.roundIds]));
    artworks.forEach((a, i) => { const e = before.artworks[i]!; expect(a.note).not.toBe(e.note); expect(a.neutralDescription).not.toBe(e.neutralDescription); expect(artwork(a.id)).toBe(a); }); rounds.forEach((r, i) => expect(r.significance).not.toBe(before.rounds[i]!.significance)); for (const c of chapters) expect(c.introduction).toHaveLength(3); expect(institutions).toHaveLength(before.institutions.length);
    await setLanguage('en'); expect(artworks).toBe(before.artworks); expect(artwork(artworks[0]!.id)).toBe(before.artworks[0]); expect(t).toBe(en);
  });
});
it('writes prices and dates as each language does', async () => {
  const seen: Record<string, string[]> = {}; for (const l of Object.keys(LANGUAGES) as Lang[]) { await setLanguage(l); seen[l] = [money(12_345_678, 23_600_000), money(950_000_000, 1_240_000_000), money(800_000, 1_540_000), localDate('c. 1870', t.date), localDate('mid 1830s', t.date), localDate('c. 1908–10, reworked in 1912', t.date), localDate('1880–1886', t.date)].map((x) => x.replace(/[\u00a0\u202f]/g, ' ')); }
  expect(seen).toEqual({
    en: ['$12–24 million', '$950 million–$1.2 billion', '$800,000–$1.5 million', 'c. 1870', 'mid 1830s', 'c. 1908–10, reworked in 1912', '1880–1886'],
    ru: ['12–24 млн $', '950 млн $ – 1,2 млрд $', '800 000 $ – 1,5 млн $', 'около 1870', 'середина 1830-х', 'около 1908–10, переработана в 1912', '1880–1886'],
    fr: ['12–24 millions de dollars', '950 millions de dollars – 1,2 milliard de dollars', '800 000 dollars – 1,5 million de dollars', 'vers 1870', 'milieu des années 1830', 'vers 1908–10, repris en 1912', '1880–1886'],
    es: ['12–24 millones de dólares', '950–1200 millones de dólares', '800.000 dólares – 1,5 millones de dólares', 'hacia 1870', 'mediados de la década de 1830', 'hacia 1908–10, retocado en 1912', '1880–1886'],
    de: ['12–24 Mio. Dollar', '950 Mio. Dollar – 1,2 Mrd. Dollar', '800.000 Dollar – 1,5 Mio. Dollar', 'um 1870', 'Mitte der 1830er-Jahre', 'um 1908–10, 1912 überarbeitet', '1880–1886'],
    it: ['12–24 milioni di dollari', '950 milioni di dollari – 1,2 miliardi di dollari', '800.000 dollari – 1,5 milioni di dollari', '1870 circa', 'metà degli anni 1830', '1908–10 circa, rielaborato nel 1912', '1880–1886'],
  });
});
it('counts in Russian', async () => { await setLanguage('ru'); expect([1, 2, 5, 11, 21, 40].map(t.credits.count)).toEqual(['1 картина', '2 картины', '5 картин', '11 картин', '21 картина', '40 картин']); });
it('uses the last language chosen, even if an earlier one arrives later', async () => { const slow = setLanguage('fr'), quick = setLanguage('en'); expect([await slow, await quick, lang]).toEqual([false, true, 'en']); });
it('remembers only a language that the game has', () => {
  const m = new Map<string, string>(); useStore({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }); expect(loadPrefs().language).toBeNull();
  m.set(PREFS_KEY, JSON.stringify({ ...DEFAULT_PREFS, language: 'de' })); expect(loadPrefs().language).toBe('de'); for (const bad of ['xx', 'toString', 7]) { m.set(PREFS_KEY, JSON.stringify({ ...DEFAULT_PREFS, language: bad })); expect(loadPrefs().language).toBeNull(); }
});
it('the pictures for shared links show the current texts', async () => {
  const now: Record<string, string> = {}; for (const l of Object.keys(LANGUAGES) as Lang[]) { await setLanguage(l); for (let n = 0; n <= JOURNEY; n++) now[`${l}-${n}`] = [t.title, t.share.score(n, JOURNEY), t.results.titles[titleIndex(n, JOURNEY)], t.share.invite].join(' | '); }
  expect(drawn, 'run npm run env:share').toEqual(now);
});
it('every network gets the address of the result and, where it can, the message', async () => {
  vi.stubGlobal('location', { href: 'https://example.org/game/?a=1#b', origin: 'https://example.org', pathname: '/game/' }); await setLanguage('ru');
  const eras = [[true, true, false], [true, true, true], [false, true, true], [true, false, true]].map((marks, i) => ({ chapterId: String(i), found: marks.filter(Boolean).length, of: 3, marks })); const r = { found: 9, of: 12, eras } as unknown as Results;
  expect(resultUrl(r)).toBe('https://example.org/game/r/ru-9/'); expect(message(r)).toBe('9 из 12 шедевров\n🟩🟩🟫 🟩🟩🟩 🟫🟩🟩 🟩🟫🟩\nА вы узнали бы шедевр раньше, чем весь мир?');
  const all = networks(r); expect(all.map((n) => n.name)).toEqual(['Telegram', 'WhatsApp', 'VK', 'Facebook', 'X']); for (const n of all) expect(decodeURIComponent(n.href), n.name).toContain('https://example.org/game/r/ru-9/'); const q = new URL(all[0]!.href).searchParams; expect(q.get('url')).toBe(resultUrl(r)); expect(q.get('text')).toBe(message(r)); expect(new URL(all[1]!.href).searchParams.get('text')).toBe(`${message(r)}\n${resultUrl(r)}`); expect(new URL(all[4]!.href).searchParams.get('text')).toBe(message(r));
  await setLanguage('de'); expect(networks(r).map((n) => n.name)).toEqual(['WhatsApp', 'Telegram', 'Facebook', 'X']); expect(resultUrl({ ...r, of: 20 })).toBe('https://example.org/game/'); vi.unstubAllGlobals();
});
