import { beforeEach, describe, expect, it } from 'vitest';
import { artwork, artworks, chapters, playableChapters, round, rounds, valuation } from '../../src/game/data';
import { CHOICES_PER_CHAPTER as PER, planPlaythrough } from '../../src/game/playthrough';
import { rng, shuffle } from '../../src/game/random';
import { chanceScore, money, results } from '../../src/game/results';
import { titleIndex } from '../../src/game/titles';
import { choiceNumber, collection, currentRound, newSave, reduce, score, stopIndex, totalChoices } from '../../src/game/state';
import { loadPrefs, loadSave, previousRounds, rememberRounds, SAVE_KEY, storage, useStore, validSave, writeSave } from '../../src/game/storage';
import type { Save } from '../../src/game/types';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
beforeEach(() => useStore(mem()));
const start = (seed = 7) => newSave(seed, 'test', 1000);
const targetOf = (s: Save) => round(currentRound(s).roundId).targetId;
const wrongOf = (s: Save) => currentRound(s).order.find((a) => a !== targetOf(s))!;
/** One step of a journey, as the game takes it. */
const step = (s: Save, right: boolean): Save => {
  switch (s.phase) {
    case 'intro': return reduce(s, { type: 'begin-walk', at: 1 });
    case 'walking': return reduce(s, { type: 'arrive' });
    case 'choosing': return reduce(s, { type: 'take-home', artworkId: right ? targetOf(s) : wrongOf(s) });
    case 'reveal': return reduce(s, { type: 'continue', at: 5000 });
    case 'summary': return reduce(s, { type: 'next-chapter' });
    case 'results': return s;
  }
};
/** Every state of a whole journey, in order. */
const states = (s: Save, right: (choice: number) => boolean) => { const all = [s]; while (s.phase !== 'results') { s = step(s, right(choiceNumber(s))); all.push(s); } return all; };
const whole = (s: Save, right: (choice: number) => boolean) => states(s, right).at(-1)!;
const until = (s: Save, phase: Save['phase'], choice = 1) => states(s, () => true).find((x) => x.phase === phase && choiceNumber(x) === choice)!;

describe('the full game', () => {
  it('has four periods of ten rounds and 240 different paintings', () => {
    expect(chapters.map((c) => [c.id, c.settingYear])).toEqual([['realism', 1860], ['impressionism', 1886], ['post-impressionism', 1905], ['modernism', 1914]]); expect(playableChapters).toHaveLength(4);
    for (const c of chapters) expect(rounds.filter((r) => r.chapterId === c.id).map((r) => r.level).sort()).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect(rounds).toHaveLength(40); expect(new Set(rounds.flatMap((r) => [r.targetId, ...r.alternativeIds])).size).toBe(240); expect(artworks).toHaveLength(240);
  });
  it('introduces every period in three sentences and every painting in one', () => {
    for (const c of chapters) expect(c.introduction, c.id).toHaveLength(3);
    for (const text of [...artworks.map((a) => a.note), ...rounds.map((r) => r.significance)]) expect(text.match(/[.!?](?=\s|$)/g) ?? [], text).toHaveLength(1);
  });
});
describe('randomization', () => {
  const plan = (seed: number, previous: string[] = []) => planPlaythrough(seed, playableChapters, rounds, previous); const ids = (p: ReturnType<typeof plan>) => p.flatMap((c) => c.rounds.map((r) => r.roundId));
  it('gives the same journey for the same seed, and others for other seeds', () => { expect(plan(11)).toEqual(plan(11)); expect(new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(plan(i)))).size).toBe(60); });
  it('plans three rounds of growing difficulty in each period: easy, middle, hard', () => { expect(PER).toBe(3); for (let s = 0; s < 50; s++) for (const c of plan(s)) { const l = c.rounds.map((r) => round(r.roundId).level); expect(l).toHaveLength(3); expect([1, 2]).toContain(l[0]); expect(l[1]).toBe(3); expect([4, 5]).toContain(l[2]); } });
  it('still uses every prepared round', () => { const seen = new Set<string>(); for (let s = 0; s < 400; s++) for (const id of ids(plan(s))) seen.add(id); expect(seen.size).toBe(rounds.length); });
  it('can plan any number of choices from one to five', () => { for (const n of [1, 2, 3, 4, 5]) for (const c of planPlaythrough(n, playableChapters, rounds, [], n)) { const l = c.rounds.map((r) => round(r.roundId).level); expect(l).toHaveLength(n); expect(l).toEqual([...new Set(l)].sort((a, b) => a - b)); } });
  it('shows 4 to 6 different paintings, always with the target', () => { const counts = new Set<number>(); for (let s = 0; s < 200; s++) for (const c of plan(s)) for (const r of c.rounds) { const d = round(r.roundId); counts.add(r.order.length); expect(new Set(r.order).size).toBe(r.order.length); expect(r.order).toContain(d.targetId); for (const a of r.order) expect([d.targetId, ...d.alternativeIds]).toContain(a); } expect([...counts].sort()).toEqual([4, 5, 6]); });
  it('puts the target in every position about equally often', () => { const at = [0, 0, 0, 0]; let n = 0; for (let s = 0; s < 6000; s++) { const r = plan(s)[0]!.rounds[0]!; if (r.order.length !== 4) continue; n++; at[r.order.indexOf(round(r.roundId).targetId)]!++; } for (const k of at) expect(k / n).toBeGreaterThan(0.21); for (const k of at) expect(k / n).toBeLessThan(0.29); });
  it('shuffles without losing anything', () => expect(shuffle(rng(3), [1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]));
  it('gives entirely new stalls on the next journey', () => { const a = ids(plan(1)), b = ids(plan(2, a)); expect(a).toHaveLength(12); expect(b.filter((x) => a.includes(x))).toEqual([]); });
});
describe('progress', () => {
  it('goes straight from the walk to the paintings, then on along the quay', () => { const seen = states(start(), () => true); expect(seen.slice(0, 7).map((s) => [s.phase, s.round, stopIndex(s)])).toEqual([['intro', 0, 0], ['walking', 0, 0], ['choosing', 0, 1], ['reveal', 0, 1], ['walking', 1, 1], ['choosing', 1, 2], ['reveal', 1, 2]]); });
  it('counts twelve choices, three in each period', () => { const seen = states(start(), () => true); expect(totalChoices(seen[0]!)).toBe(12); expect(seen.filter((s) => s.phase === 'choosing').map(choiceNumber)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1)); expect(seen.filter((s) => s.phase === 'summary').map(choiceNumber)).toEqual([3, 6, 9]); expect(seen.filter((s) => s.phase === 'intro')).toHaveLength(4); });
  it('counts each choice once, whatever is pressed twice', () => { let s = until(start(), 'reveal'); expect(reduce(s, { type: 'take-home', artworkId: currentRound(s).order[1]! })).toBe(s); s = reduce(reduce(s, { type: 'continue', at: 2 }), { type: 'continue', at: 3 }); expect([s.phase, s.round, score(s)]).toEqual(['walking', 1, 1]); expect(collection(s)).toHaveLength(1); });
  it('refuses a painting that is not on the stall', () => { const s = until(start(), 'choosing'); expect(reduce(s, { type: 'take-home', artworkId: 'aw-999' })).toBe(s); });
  it('cannot skip a period, or leave the last one for another', () => { const s = until(start(), 'choosing', 3); expect(reduce(s, { type: 'next-chapter' })).toBe(s); const end = whole(start(), () => true); expect(reduce(end, { type: 'next-chapter' })).toBe(end); });
  it('finishes with twelve different paintings and the right score', () => { const s = whole(start(), (i) => i % 4 === 0); expect([s.phase, s.completedAt, score(s)]).toEqual(['results', 5000, 3]); const c = collection(s); expect(new Set(c.map((e) => e.artworkId)).size).toBe(12); expect(c.map((e) => e.recognised)).toEqual(Array.from({ length: 12 }, (_, i) => (i + 1) % 4 === 0)); });
});
describe('results', () => {
  it('adds up the score by period, the artists and the coverage of the estimate', () => {
    const s = whole(start(), (i) => i <= 4), r = results(s, collection(s)); expect([r.found, r.of]).toEqual([4, 12]); expect(r.eras.map((e) => [e.found, e.of])).toEqual([[3, 3], [1, 3], [0, 3], [0, 3]]); expect(r.artists).toBe(new Set(collection(s).map((e) => artwork(e.artworkId).artist)).size);
    const known = collection(s).map((e) => valuation(e.artworkId)).filter((v) => v !== null); expect(r.valued).toBe(known.length); expect(r.low).toBe(known.reduce((n, v) => n + v.low, 0)); expect(r.high).toBe(known.reduce((n, v) => n + v.high, 0)); if (r.best) expect(r.best.high).toBeLessThanOrEqual(r.high);
  });
  it('knows what choosing at random would give', () => { const s = start(); expect(chanceScore(s)).toBeCloseTo(s.chapters.flatMap((c) => c.rounds).reduce((n, r) => n + 1 / r.order.length, 0)); expect(chanceScore(s)).toBeGreaterThan(12 / 6); expect(chanceScore(s)).toBeLessThan(3); });
  it('gives a title for every score', () => expect(Array.from({ length: 13 }, (_, n) => titleIndex(n, 12))).toEqual([0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4]));
  it('writes prices as broad ranges', () => expect([money(12_345_678, 23_600_000), money(40_000, 90_000), money(800_000, 1_540_000), money(950_000_000, 1_240_000_000), money(500_000, 500_000)].map((x) => x.replaceAll('\u00a0', ' '))).toEqual(['$12–24 million', '$40,000–90,000', '$800,000–$1.5 million', '$950 million–$1.2 billion', '$500,000']));
});
describe('saving', () => {
  it('restores exactly what was saved, at every moment of a journey', () => { for (const s of states(start(99), (i) => i % 3 === 0)) { writeSave(s); expect(loadSave()).toEqual({ status: 'ok', save: s }); } });
  it('starts afresh after the prototype', () => { storage().setItem(SAVE_KEY, JSON.stringify({ ...start(), v: 1 })); expect(loadSave().status).toBe('none'); });
  it('reports nothing, or damage, without throwing', () => { expect(loadSave().status).toBe('none'); const s = start(); for (const junk of ['{', 'null', '[]', '{"v":2}', '"x"', JSON.stringify({ ...s, round: 9 }), JSON.stringify({ ...s, chapter: 4 }), JSON.stringify({ ...s, picks: { [currentRound(s).roundId]: targetOf(s) } }), JSON.stringify({ ...s, phase: 'reveal' }), JSON.stringify({ ...s, phase: 'summary' }), JSON.stringify({ ...s, phase: 'merchant' }), JSON.stringify({ ...until(s, 'summary', PER), phase: 'results' })]) { storage().setItem(SAVE_KEY, junk); expect(loadSave().status, junk.slice(0, 40)).toBe('damaged'); } });
  it('lets a longer journey from an earlier version be finished', () => { const s: Save = { ...start(), chapters: planPlaythrough(7, playableChapters, rounds, [], 5) }; for (const x of states(s, () => true)) expect(validSave(JSON.parse(JSON.stringify(x)))).toEqual(x); expect(score(whole(s, () => true))).toBe(20); });
  it('rejects tampered orders', () => { const s = structuredClone(start()); s.chapters[0]!.rounds[0]!.order[0] = s.chapters[0]!.rounds[0]!.order[1]!; expect(validSave(s)).toBeNull(); });
  it('remembers the last finished journey and survives bad preferences', () => { const s = start(); rememberRounds(s); expect(previousRounds()).toEqual(s.chapters.flatMap((c) => c.rounds.map((r) => r.roundId))); storage().setItem('before-they-were-masterpieces.prefs', '{"volume":9,"motion":"warp"}'); expect(loadPrefs()).toMatchObject({ volume: 0.6, motion: 'system' }); });
  it('keeps going when storage is full', () => { useStore({ getItem: () => null, setItem: () => { throw new Error('full'); }, removeItem: () => undefined }); expect(writeSave(start())).toBe(false); });
});
