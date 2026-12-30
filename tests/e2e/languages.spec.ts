import fs from 'node:fs';
import type { Page } from '@playwright/test';
import { de } from '../../src/i18n/de';
import { es } from '../../src/i18n/es';
import { fr } from '../../src/i18n/fr';
import { it } from '../../src/i18n/it';
import { ru } from '../../src/i18n/ru';
import { ALL, btn, expect, jump, loaded, paintings, PER, roomUnderReason, saved, test, works } from './helpers';
const UI = { ru, fr, es, de, it } as const; type Code = keyof typeof UI;
interface Texts { chapters: Record<string, { name: string; introduction: string[] }>; artists: Record<string, string>; rounds: Record<string, string>; artworks: Record<string, { title: string; alt: string; note: string }> }
const texts = (l: Code) => JSON.parse(fs.readFileSync(`src/i18n/texts/${l}.json`, 'utf8')) as Texts; const longest = (x: string[]) => x.reduce((a, b) => (b.length > a.length ? b : a));
const speak = (p: Page, l: Code) => p.addInitScript((l) => { const k = 'before-they-were-masterpieces.prefs'; if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ language: l })); }, l);
const picker = (p: Page, label: string) => p.getByRole('combobox', { name: label });

test('the language is chosen on the first page, changes everything at once and is remembered', async ({ page }) => {
  await page.goto('./'); await expect(page.locator('html')).toHaveAttribute('lang', 'en'); await expect(picker(page, 'Language').locator('option')).toHaveText(['English', 'Русский', 'Français', 'Español', 'Deutsch', 'Italiano']);
  await picker(page, 'Language').selectOption({ label: 'Русский' }); await expect(page.getByRole('heading', { name: ru.title })).toBeVisible(); await expect(page).toHaveTitle(ru.title); await expect(page.locator('html')).toHaveAttribute('lang', 'ru'); await page.reload(); await expect(btn(page, ru.opening.begin)).toBeVisible(); await expect(picker(page, ru.settings.language)).toHaveValue('ru');
});
test('changing the language in the middle of a round keeps the stall, the choice and the score', async ({ page }) => {
  await jump(page, 'choosing', PER + 1); await loaded(page); const before = await saved(page); const order = () => paintings(page).evaluateAll((e) => e.map((x) => x.querySelector('img')!.getAttribute('src'))); const a = await order(); await paintings(page).nth(1).click();
  await btn(page, 'Settings').click(); await picker(page, 'Language').selectOption('fr'); await expect(page.getByRole('dialog').getByRole('heading', { name: fr.settings.title })).toBeVisible(); await btn(page, fr.settings.close).click();
  await expect(page.getByRole('heading', { name: fr.choose.question })).toBeVisible(); expect(await order()).toEqual(a); await expect(paintings(page).nth(1)).toHaveAttribute('aria-pressed', 'true'); expect((await saved(page)).chapters).toEqual(before.chapters); const label = await paintings(page).nth(1).getAttribute('aria-label'); const id = before.chapters.flatMap((c) => c.rounds)[PER + 1]!.order[1]!; expect(label).toContain(texts('fr').artworks[id]!.alt);
  await btn(page, fr.choose.take).click(); await expect(page.locator('.reveal')).toContainText(texts('fr').artworks[id]!.title);
});
test.describe('a French browser', () => { test.use({ locale: 'fr-CA' }); test('starts in French', async ({ page }) => { await page.goto('./'); await expect(btn(page, fr.opening.begin)).toBeVisible(); }); });
test.describe('a Japanese browser', () => { test.use({ locale: 'ja-JP' }); test('starts in English', async ({ page }) => { await page.goto('./'); await expect(btn(page, 'Begin your journey')).toBeVisible(); }); });
test.describe('without the language file', () => { test.use({ expectErrors: /./ }); test('the game stays in English', async ({ page }) => { await page.route(/\/assets\/ru-[^/]+\.js$/, (r) => r.abort()); await speak(page, 'ru'); await page.goto('./'); await expect(btn(page, 'Begin your journey')).toBeVisible(); }); });
test('only the language in use is downloaded', async ({ page }) => { const got: string[] = []; page.on('request', (r) => { const m = /\/assets\/(ru|fr|es|de|it)-[^/]+\.js$/.exec(r.url()); if (m) got.push(m[1]!); }); await page.goto('./'); await expect(btn(page, 'Begin your journey')).toBeVisible(); expect(got).toEqual([]); await picker(page, 'Language').selectOption('it'); await expect(btn(page, it.opening.begin)).toBeVisible(); expect([...new Set(got)]).toEqual(['it']); });

const SIZES = { 'smallest-phone': [320, 548], 'phone-on-its-side': [667, 331], tablet: [820, 1106], desktop: [1440, 900] } as const;
for (const l of Object.keys(UI) as Code[]) for (const [name, [width, height]] of Object.entries(SIZES)) test.describe(`${l} ${name}`, () => {
  const touch = name !== 'desktop'; test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  test(`${l}, ${name}: every screen fits, even with the longest texts`, async ({ page }) => {
    test.setTimeout(90_000); const s = UI[l], x = texts(l); await speak(page, l); const go = (phase: Parameters<typeof jump>[1], choice: number, right = false) => jump(page, phase, choice, right, './', s);
    const shot = async (n: string) => { await page.waitForTimeout(500); await page.screenshot({ path: `test-results/languages/${l}-${name}-${n}.jpg`, type: 'jpeg', quality: 80 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), n).toBeLessThanOrEqual(0); expect(await page.evaluate(() => [...document.querySelectorAll('dialog[open], dialog[open] .scroll, .page, .sheet:not([data-leaving]), .sheet:not([data-leaving]) .scroll, .small-in, button:not(.painting), a')].filter((e) => e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1).map((e) => `${e.className}: ${e.textContent!.slice(0, 40)}`)), `${n}: nothing is cut off at the side`).toEqual([]); };
    const inside = (label: string) => expect(btn(page, label), label).toBeInViewport({ ratio: 1 }); const hud = async () => { const w = await page.locator('.hud').evaluate((h) => [...h.querySelectorAll('nav, .where, .progress p')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; })); for (const [i, a] of w.entries()) { expect(a[0]!).toBeGreaterThanOrEqual(0); expect(a[1]!).toBeLessThanOrEqual(width + 0.5); for (const b of w.slice(i + 1)) expect(a[1]! <= b[0]! + 0.5 || b[1]! <= a[0]! + 0.5 || a[3]! <= b[2]! + 0.5 || b[3]! <= a[2]! + 0.5, 'the running head does not overlap').toBe(true); } };
    await page.goto('./'); await inside(s.opening.begin); await expect(picker(page, s.settings.language)).toBeInViewport({ ratio: 1 }); await expect(page.getByRole('link', { name: `${s.credits.by} ${s.credits.author}` })).toBeInViewport({ ratio: 1 }); await shot('1-opening'); await btn(page, s.opening.begin).click(); await btn(page, s.intro.walk).waitFor();
    for (const [i, c] of Object.values(x.chapters).entries()) { // every introduction must be readable without scrolling
      await page.evaluate(([name, ps]) => { document.querySelector('.intro h2')!.textContent = name; document.querySelectorAll('.intro .prose p').forEach((p, k) => { p.textContent = ps[k]!; }); }, [c.name, c.introduction] as const); expect(await page.evaluate(() => document.querySelector('.page .actions')!.getBoundingClientRect().top - [...document.querySelectorAll('.page .prose p')].at(-1)!.getBoundingClientRect().bottom), `introduction ${i + 1}`).toBeGreaterThanOrEqual(-1); await inside(s.intro.walk); }
    await shot('2-intro'); await hud();
    await go('choosing', 2 * PER - 1); await loaded(page); await paintings(page).nth(1).click(); await shot('3-choosing'); await inside(s.choose.take); await inside(s.choose.look); await hud(); const html = await page.locator('.choosing').evaluate((e) => e.outerHTML); const here = (await saved(page)).chapters.flatMap((c) => c.rounds)[2 * PER - 1]!; for (const id of here.order) { const w = works.get(id)!; for (const secret of [w.artist, w.title, x.artworks[id]!.title, x.artworks[id]!.note, `"${id}"`]) expect(html, `leak: ${secret}`).not.toContain(`>${secret}<`); }
    await btn(page, s.choose.look).click(); await shot('4-inspect'); await expect(btn(page, s.choose.take).last()).toBeInViewport({ ratio: 1 }); await inside(s.inspect.close);
    await go('reveal', 2 * PER + 1); await loaded(page); await inside(s.reveal.onward); await page.locator('.reveal .why').evaluateAll((e, w) => e.forEach((p, i) => { p.textContent = w[i]!; }), [longest(Object.values(x.rounds)), longest(Object.values(x.artworks).map((a) => a.note))]); await shot('5-reveal'); expect(await roomUnderReason(page), 'the reason can be read without scrolling').toBeGreaterThanOrEqual(-1);
    await go('summary', 3 * PER - 1, true); await shot('6-summary'); await inside(s.summary.onward(1914)); await hud();
    await btn(page, s.hud.settings).click(); await shot('7-settings'); await inside(s.settings.close); await btn(page, s.settings.close).click();
    await go('results', ALL - 1, true); await btn(page, s.results.share).waitFor(); await shot('8-results'); await expect(page.locator('.figure').nth(1)).toContainText(l === 'ru' ? '$' : /d(o|ó)l|Dollar/); await btn(page, s.results.share).click(); await page.locator('.share img').waitFor(); await shot('9-share'); await inside(s.share.close); await expect(page.locator('.networks a').last()).toBeInViewport({ ratio: 1 });
  });
});
