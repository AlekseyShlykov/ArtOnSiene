import { expect, test as base, type Page } from '@playwright/test';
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
export { expect };
export const SAVE = 'before-they-were-masterpieces.save';
export const btn = (p: Page, name: string | RegExp) => p.getByRole('button', { name, exact: typeof name === 'string' });
export const events = (p: Page) => p.evaluate(() => (window as unknown as { __events: { name: string; properties: Record<string, unknown> }[] }).__events.map((e) => ({ name: e.name, ...e.properties })));
export const saved = (p: Page) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)!), SAVE);
export const begin = async (p: Page, url = './') => { await p.goto(url); await btn(p, 'Begin your journey').click(); await btn(p, 'Start walking').waitFor(); };
/** Starts a journey, then moves the saved game to a later moment and resumes it, as a returning player would. */
export const jump = async (p: Page, phase: 'merchant' | 'choosing' | 'reveal' | 'summary', round = 0, right = false, url = './') => {
  await p.goto(url); await btn(p, /^(Begin|Continue) /).waitFor(); if (await btn(p, 'Begin your journey').isVisible()) { await btn(p, 'Begin your journey').click(); await btn(p, 'Start walking').waitFor(); } const targets = ['aw-001', 'aw-007', 'aw-013'];
  await p.evaluate(([k, phase, round, right, targets]) => { const s = JSON.parse(localStorage.getItem(k as string)!); const plan = s.chapters[0].rounds; const upto = phase === 'summary' ? plan.length : (round as number) + (phase === 'reveal' ? 1 : 0); s.picks = {}; delete s.completedAt; s.phase = phase; s.round = phase === 'summary' ? plan.length - 1 : round; s.chapterStartedAt = s.startedAt; if (phase === 'summary') s.completedAt = s.startedAt + 1000; for (let i = 0; i < upto; i++) s.picks[plan[i].roundId] = right ? (targets as string[])[i] : plan[i].order.find((a: string) => !(targets as string[]).includes(a)); localStorage.setItem(k as string, JSON.stringify(s)); }, [SAVE, phase, round, right, targets] as const);
  await p.reload(); await btn(p, 'Continue journey').click();
};
export const loaded = (p: Page) => expect.poll(() => p.evaluate(() => { const i = [...document.querySelectorAll<HTMLImageElement>('.painting img, .featured img')]; return i.length > 0 && i.every((x) => x.complete && x.naturalWidth > 0 && getComputedStyle(x).opacity === '1'); }), { timeout: 15_000 }).toBe(true);
