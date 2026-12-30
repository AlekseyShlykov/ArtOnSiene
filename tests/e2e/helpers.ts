import fs from 'node:fs';
import { expect, test as base, type Page } from '@playwright/test';
import { CHOICES_PER_CHAPTER as PER } from '../../src/game/playthrough';
import { en, type Strings } from '../../src/i18n/en';
/** Every test fails on any console error, page error or failed request, unless it says that it expects some. */
export const test = base.extend<{ expectErrors: RegExp | null; watch: void }>({
  expectErrors: [null, { option: true }],
  watch: [async ({ page, expectErrors }, use) => {
    const bad: string[] = []; const add = (s: string) => { if (!expectErrors?.test(s)) bad.push(s); };
    page.on('pageerror', (e) => add('page: ' + e.message)); page.on('console', (m) => { if (m.type() === 'error') add('console: ' + m.text()); });
    page.on('requestfailed', (r) => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') add('request: ' + r.url() + ' ' + r.failure()?.errorText); }); page.on('response', (r) => { if (r.status() >= 400) add(`status ${r.status()}: ${r.url()}`); });
    await use(); expect(bad).toEqual([]);
  }, { auto: true }],
});
export { expect, PER };
/** Choices in the whole journey. The last choice of period p, counted from 1, is number p * PER - 1 for `jump`. */
export const ALL = 4 * PER;
const read = (f: string) => JSON.parse(fs.readFileSync(`data/${f}.json`, 'utf8'));
interface Work { images: { m: { w: number; h: number } }; id: string; title: string; artist: string; institution: string; note: string }
interface Plan { chapters: { chapterId: string; rounds: { roundId: string; order: string[] }[] }[]; picks: Record<string, string>; seed: number }
export const works = new Map((read('artworks').artworks as Work[]).map((a) => [a.id, a]));
/** The shape of the narrowest painting in the game, width over height. */
export const NARROWEST = Math.min(...[...works.values()].map((a) => a.images.m.w / a.images.m.h));
export const targets: Record<string, string> = Object.fromEntries((read('rounds').rounds as { id: string; targetId: string }[]).map((r) => [r.id, r.targetId]));
export const valued = new Set((read('valuations').valuations as { artworkId: string }[]).map((v) => v.artworkId));
export const SAVE = 'before-they-were-masterpieces.save';
export const QUESTION = 'Which painting will stand the test of time?';
export const PRICE = /[$€£]\s?\d|\bmillion\b/i;
export const btn = (p: Page, name: string | RegExp) => p.getByRole('button', { name, exact: typeof name === 'string' });
export const events = (p: Page) => p.evaluate(() => (window as unknown as { __events: { name: string; properties: Record<string, unknown> }[] }).__events.map((e) => ({ name: e.name, ...e.properties }))) as Promise<({ name: string } & Record<string, unknown>)[]>;
export const saved = (p: Page) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SAVE) as Promise<Plan>;
export const paintings = (p: Page) => p.locator('.sheet:not([data-leaving]) .painting');
export const begin = async (p: Page, url = './') => { await p.goto(url); await btn(p, 'Begin your journey').click(); await btn(p, 'Start walking').waitFor(); };
/**
 * Starts a journey, then moves the saved game to a later moment and resumes it, as a returning player would.
 * `choice` counts from 0 to ALL - 1 across the whole journey. Every earlier choice is right or wrong, as asked.
 * In another language, pass its strings, so that the buttons can be found.
 */
export const jump = async (p: Page, phase: 'walking' | 'choosing' | 'reveal' | 'summary' | 'results', choice = 0, right = false, url = './', s: Strings = en) => {
  await p.goto(url); await btn(p, s.opening.begin).or(btn(p, s.opening.resume)).waitFor(); if (await btn(p, s.opening.begin).isVisible()) { await btn(p, s.opening.begin).click(); await btn(p, s.intro.walk).waitFor(); }
  await p.evaluate(([k, phase, choice, right, targets]) => {
    const s = JSON.parse(localStorage.getItem(k)!) as Record<string, unknown> & Plan & { startedAt: number }; const flat = s.chapters.flatMap((c, ci) => c.rounds.map((r, ri) => ({ ...r, ci, ri }))); const here = flat[choice]!; const upto = choice + (phase === 'walking' || phase === 'choosing' ? 0 : 1);
    interface Plan { chapters: { rounds: { roundId: string; order: string[] }[] }[]; picks: Record<string, string> }
    s.picks = Object.fromEntries(flat.slice(0, upto).map((r) => [r.roundId, right ? targets[r.roundId]! : r.order.find((a) => a !== targets[r.roundId])!]));
    Object.assign(s, { phase, chapter: here.ci, round: here.ri, chapterStartedAt: s.startedAt, completedAt: phase === 'results' ? s.startedAt + 1000 : null }); localStorage.setItem(k, JSON.stringify(s));
  }, [SAVE, phase, choice, right, targets] as const);
  await p.reload(); await btn(p, s.opening.resume).click();
};
/** Free space under the first reason, down to the button if that is below it, else down to the edge of the screen. Negative: the player has to scroll to read it. */
export const roomUnderReason = (p: Page) => p.evaluate(() => { const why = document.querySelector('.reveal .why')!.getBoundingClientRect(), next = document.querySelector('.reveal > footer')!.getBoundingClientRect(); return (next.top > why.top ? next.top : innerHeight) - why.bottom; });
export const loaded = (p: Page) => expect.poll(() => p.evaluate(() => { const i = [...document.querySelectorAll<HTMLImageElement>('.sheet:not([data-leaving]) .painting img, .featured img')]; return i.length > 0 && i.every((x) => x.complete && x.naturalWidth > 0 && getComputedStyle(x).opacity === '1'); }), { timeout: 15_000 }).toBe(true);
