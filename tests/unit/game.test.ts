import { beforeEach, describe, expect, it } from 'vitest';
import { artworks, chapters, playableChapters, round, rounds } from '../../src/game/data';
import { planPlaythrough } from '../../src/game/playthrough';
import { rng, shuffle } from '../../src/game/random';
import { collection, currentRound, newSave, reduce, score, stopIndex } from '../../src/game/state';
import { loadPrefs, loadSave, previousRounds, rememberRounds, SAVE_KEY, storage, useStore, validSave, writeSave } from '../../src/game/storage';
import type { Chapter, Round, Save } from '../../src/game/types';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };
beforeEach(() => useStore(mem()));
const start = (seed = 7) => newSave(seed, 'test', 1000);
const play = (s: Save, pick: (r: ReturnType<typeof currentRound>) => string) => { s = reduce(s, { type: 'begin-walk', at: 1 }); s = reduce(s, { type: 'arrive' }); s = reduce(s, { type: 'open-stall' }); return reduce(s, { type: 'take-home', artworkId: pick(currentRound(s)) }); };
const whole = (s: Save, right: (i: number) => boolean) => { s = reduce(s, { type: 'begin-walk', at: 1 }); const n = s.chapters[0]!.rounds.length; for (let i = 0; i < n; i++) { s = reduce(s, { type: 'arrive' }); s = reduce(s, { type: 'open-stall' }); const r = currentRound(s), t = round(r.roundId).targetId; s = reduce(s, { type: 'take-home', artworkId: right(i) ? t : r.order.find((a) => a !== t)! }); s = reduce(s, { type: 'continue', at: 5000 }); } return s; };
/** A made-up full-size game, to prove the planner is ready for 4 chapters of 10 rounds. */
const bigChapters = [1, 2, 3, 4].map((n) => ({ id: `c${n}`, order: n })) as Chapter[];
const bigRounds = bigChapters.flatMap((c) => [1, 2, 3, 4, 5].flatMap((l) => ['a', 'b'].map((v) => ({ id: `${c.id}-${l}${v}`, chapterId: c.id, level: l, targetId: `${c.id}-${l}${v}-t`, alternativeIds: [1, 2, 3, 4, 5].map((k) => `${c.id}-${l}${v}-${k}`) })))) as Round[];

describe('randomization', () => {
  it('gives the same journey for the same seed, and others for other seeds', () => { expect(planPlaythrough(11, playableChapters, rounds)).toEqual(planPlaythrough(11, playableChapters, rounds)); expect(new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(planPlaythrough(i, playableChapters, rounds)))).size).toBeGreaterThan(55); });
  it('shows 4 to 6 different paintings, always with the target', () => { const counts = new Set<number>(); for (let s = 0; s < 400; s++) for (const c of planPlaythrough(s, playableChapters, rounds)) for (const r of c.rounds) { const d = round(r.roundId); counts.add(r.order.length); expect(new Set(r.order).size).toBe(r.order.length); expect(r.order).toContain(d.targetId); for (const a of r.order) expect([d.targetId, ...d.alternativeIds]).toContain(a); } expect([...counts].sort()).toEqual([4, 5, 6]); });
  it('puts the target in every position about equally often', () => { const at = [0, 0, 0, 0]; let n = 0; for (let s = 0; s < 6000; s++) { const r = planPlaythrough(s, playableChapters, rounds)[0]!.rounds[0]!; if (r.order.length !== 4) continue; n++; at[r.order.indexOf(round(r.roundId).targetId)]!++; } for (const k of at) expect(k / n).toBeGreaterThan(0.21); for (const k of at) expect(k / n).toBeLessThan(0.29); });
  it('shuffles without losing anything', () => expect(shuffle(rng(3), [1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]));
  it('plans the full game: 5 ascending rounds in each of 4 chapters', () => { const p = planPlaythrough(5, bigChapters, bigRounds); expect(p.map((c) => c.rounds.map((r) => Number(r.roundId.split('-')[1]![0])))).toEqual(Array(4).fill([1, 2, 3, 4, 5])); });
  it('avoids the rounds of the previous journey when it can', () => { const a = planPlaythrough(1, bigChapters, bigRounds).flatMap((c) => c.rounds.map((r) => r.roundId)); const b = planPlaythrough(2, bigChapters, bigRounds, a).flatMap((c) => c.rounds.map((r) => r.roundId)); expect(b.filter((x) => a.includes(x))).toEqual([]); });
});
describe('progress', () => {
  it('walks, chooses, reveals and moves on', () => { let s = start(); expect(stopIndex(s)).toBe(0); s = play(s, (r) => r.order[0]!); expect(s.phase).toBe('reveal'); expect(stopIndex(s)).toBe(1); s = reduce(s, { type: 'continue', at: 2 }); expect([s.phase, s.round, stopIndex(s)]).toEqual(['walking', 1, 1]); });
  it('counts each choice once, whatever is pressed twice', () => { let s = play(start(), (r) => round(r.roundId).targetId); const again = reduce(s, { type: 'take-home', artworkId: currentRound(s).order[1]! }); expect(again).toBe(s); s = reduce(reduce(s, { type: 'continue', at: 2 }), { type: 'continue', at: 3 }); expect(s.round).toBe(1); expect(score(s)).toBe(1); expect(collection(s)).toHaveLength(1); });
  it('refuses a painting that is not on the stall', () => { let s = start(); s = play(s, () => 'aw-999'); expect(s.phase).toBe('choosing'); expect(collection(s)).toHaveLength(0); });
  it('scores and finishes a whole journey', () => { const s = whole(start(), (i) => i !== 1); expect([s.phase, s.completedAt, score(s)]).toEqual(['summary', 5000, 2]); const c = collection(s); expect(c).toHaveLength(3); expect(new Set(c.map((e) => e.artworkId)).size).toBe(3); expect(c.map((e) => e.recognised)).toEqual([true, false, true]); });
});
describe('saving', () => {
  it('restores exactly what was saved, in every phase', () => { let s = start(99); const steps: Save[] = [s]; const go = (n: Save) => steps.push((s = n)); go(reduce(s, { type: 'begin-walk', at: 1 })); go(reduce(s, { type: 'arrive' })); go(reduce(s, { type: 'open-stall' })); go(reduce(s, { type: 'take-home', artworkId: currentRound(s).order[2]! })); go(reduce(s, { type: 'continue', at: 2 })); go(whole(start(99), () => true)); for (const x of steps) { writeSave(x); expect(loadSave()).toEqual({ status: 'ok', save: x }); } });
  it('reports nothing, or damage, without throwing', () => { expect(loadSave().status).toBe('none'); for (const junk of ['{', 'null', '[]', '{"v":2}', '"x"', JSON.stringify({ ...start(), round: 9 }), JSON.stringify({ ...start(), picks: { 'imp-l1-a': 'aw-007' } }), JSON.stringify({ ...start(), phase: 'reveal' })]) { storage().setItem(SAVE_KEY, junk); expect(loadSave().status).toBe('damaged'); } });
  it('rejects tampered orders', () => { const s = structuredClone(start()); s.chapters[0]!.rounds[0]!.order[0] = s.chapters[0]!.rounds[0]!.order[1]!; expect(validSave(s)).toBeNull(); });
  it('remembers the last finished journey and survives bad preferences', () => { const s = start(); rememberRounds(s); expect(previousRounds()).toEqual(rounds.map((r) => r.id)); storage().setItem('before-they-were-masterpieces.prefs', '{"volume":9,"motion":"warp"}'); expect(loadPrefs()).toMatchObject({ volume: 0.6, motion: 'system' }); });
  it('keeps going when storage is full', () => { useStore({ getItem: () => null, setItem: () => { throw new Error('full'); }, removeItem: () => undefined }); expect(writeSave(start())).toBe(false); });
});
it('has exactly one chapter open in the prototype', () => { expect(chapters).toHaveLength(4); expect(playableChapters.map((c) => c.id)).toEqual(['impressionism']); expect(artworks).toHaveLength(18); });
