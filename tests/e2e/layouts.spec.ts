import { ALL, begin, btn, expect, jump, loaded, NARROWEST, paintings, PER, test } from './helpers';
// Phones and tablets are measured with the browser's own bars open, which is the smallest view a player gets.
const SIZES = {
  desktop: [1440, 900], wide: [2560, 1080],
  tablet: [820, 1106], 'tablet-large': [1024, 1292], 'tablet-android': [800, 1180], 'tablet-landscape': [1180, 746], 'tablet-landscape-small': [1024, 690],
  phone: [390, 844], 'phone-bars': [393, 660], 'small-phone': [360, 640], 'smallest-phone': [320, 548], 'phone-landscape': [844, 390], 'phone-landscape-bars': [740, 324], 'small-phone-landscape': [667, 331],
} as const;
for (const [name, [width, height]] of Object.entries(SIZES)) test.describe(name, () => { const touch = /phone|tablet/.test(name);
 test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 });
 test(`${name} ${width}×${height}: every screen fits`, async ({ page }) => {
  test.setTimeout(90_000); const shot = async (n: string) => { await page.waitForTimeout(700); await page.screenshot({ path: `test-results/layouts/${name}-${n}.jpg`, type: 'jpeg', quality: 82 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), n).toBeLessThanOrEqual(0); };
  const inside = (label: string | RegExp) => expect(btn(page, label)).toBeInViewport({ ratio: 1 });
  await page.goto('./'); await inside('Begin your journey'); await shot('1-opening'); await begin(page); await shot('2-intro'); await inside('Start walking');
  await inside('Settings'); const clear = await page.evaluate(() => document.querySelector('.page .actions')!.getBoundingClientRect().top - [...document.querySelectorAll('.page .prose p')].at(-1)!.getBoundingClientRect().bottom); expect(clear, 'the introduction can be read without scrolling').toBeGreaterThanOrEqual(-1);
  await jump(page, 'choosing', 2 * PER - 1); await loaded(page); await paintings(page).nth(1).click(); await shot('3-choosing'); await inside('Take it home'); await expect(page.locator('.hud .progress')).toBeInViewport({ ratio: 1 });
  const boxes = await paintings(page).evaluateAll((e) => e.map((x) => { const r = x.getBoundingClientRect(), i = x.querySelector('img')!; return { l: r.left, t: r.top, r: r.right, b: r.bottom, shown: r.width / r.height, real: i.naturalWidth / i.naturalHeight, long: Math.max(r.width, r.height) }; })); for (const b of boxes) { expect(Math.abs(b.shown / b.real - 1)).toBeLessThan(0.03); expect(b.l).toBeGreaterThanOrEqual(0); expect(b.t).toBeGreaterThanOrEqual(0); expect(b.r).toBeLessThanOrEqual(width + 1); expect(b.b).toBeLessThanOrEqual(height + 1); expect(b.long).toBeGreaterThan(80); }
  await jump(page, 'reveal', 2 * PER + 1); await loaded(page); await shot('4-reveal'); await inside('Continue along the Seine'); expect(await page.evaluate(() => document.querySelector('.reveal > footer')!.getBoundingClientRect().top - document.querySelector('.reveal .why')!.getBoundingClientRect().bottom), 'the reason can be read without scrolling').toBeGreaterThanOrEqual(-1);
  const pair = await page.locator('.pair .frame').evaluateAll((e) => e.map((x) => { const r = x.getBoundingClientRect(), i = x.querySelector('img')!; return { l: r.left, t: r.top, r: r.right, b: r.bottom, shape: r.width / r.height / (i.naturalWidth / i.naturalHeight) }; })); for (const f of pair) { expect(Math.abs(f.shape - 1)).toBeLessThan(0.03); expect(f.r).toBeLessThanOrEqual(width - 8); } const [a, b] = pair; if (b) expect(b.l - a!.r >= 12 || b.t - a!.b >= 12, 'the two paintings hang apart').toBe(true);
  await jump(page, 'summary', 3 * PER - 1, true); await shot('5-summary'); await inside('Walk on to 1914'); const room = await page.evaluate((narrowest) => { document.querySelector<HTMLElement>('.thumbs .frame')!.style.aspectRatio = String(narrowest); return document.querySelector('.summary .actions')!.getBoundingClientRect().top - document.querySelector('.thumbs')!.getBoundingClientRect().bottom; }, NARROWEST); expect(room, 'even the narrowest painting hangs clear of the button').toBeGreaterThanOrEqual(-1);
  await jump(page, 'results', ALL - 1, true); await btn(page, 'Share your result').waitFor(); await shot('6-results'); await btn(page, 'Share your result').click(); await page.locator('.share img').waitFor(); await shot('7-share'); if (height > 400) await inside('Close'); await btn(page, 'Close').click();
  await page.locator('.results .gallery').scrollIntoViewIfNeeded(); await page.locator('.results').evaluate((e) => e.scrollBy(0, e.clientHeight * 0.7)); await shot('8-gallery'); await page.locator('.results .gallery .frame').nth(2).click(); await shot('9-inspect'); await inside('Back to your collection'); await inside('Next painting');
 });
});

test.describe('fingers', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  test('a swipe changes the painting, two taps and a pinch zoom, and a tap opens the painting already chosen', async ({ page }) => {
    await jump(page, 'choosing', 2); await loaded(page); const cdp = await page.context().newCDPSession(page); type P = [number, number][];
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', p: P) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) }); const drag = async (from: P, to: P) => { await touch('touchStart', from); for (let i = 1; i <= 6; i++) await touch('touchMove', from.map(([x, y], k) => [x + ((to[k]![0] - x) * i) / 6, y + ((to[k]![1] - y) * i) / 6])); await touch('touchEnd', []); };
    const heading = page.locator('.inspector h2'), lens = page.locator('.lens'); const n = await paintings(page).count();
    await paintings(page).first().tap(); await expect(paintings(page).first()).toHaveAttribute('aria-pressed', 'true'); await paintings(page).first().tap(); await expect(heading).toHaveText(`Painting 1 of ${n}`);
    await drag([[300, 400]], [[90, 410]]); await expect(heading).toHaveText(`Painting 2 of ${n}`); await drag([[90, 400]], [[300, 410]]); await expect(heading).toHaveText(`Painting 1 of ${n}`);
    await drag([[90, 400]], [[300, 410]]); await expect(heading, 'there is nothing before the first painting').toHaveText(`Painting 1 of ${n}`); await drag([[200, 300]], [[210, 520]]); await expect(heading, 'a vertical drag is not a swipe').toHaveText(`Painting 1 of ${n}`);
    await expect(lens).not.toHaveAttribute('data-zoomed'); await page.touchscreen.tap(195, 400); await page.touchscreen.tap(195, 400); await expect(lens).toHaveAttribute('data-zoomed'); await drag([[300, 400]], [[90, 410]]); await expect(heading, 'a zoomed painting is moved, not changed').toHaveText(`Painting 1 of ${n}`);
    await page.waitForTimeout(350); await page.touchscreen.tap(195, 400); await page.touchscreen.tap(195, 400); await expect(lens).not.toHaveAttribute('data-zoomed'); await drag([[180, 400], [210, 400]], [[90, 400], [300, 400]]); await expect(lens).toHaveAttribute('data-zoomed'); await expect(heading).toHaveText(`Painting 1 of ${n}`);
  });
});

for (const [name, width, height] of [['phone', 393, 660], ['smallest phone', 320, 548], ['phone on its side', 740, 324], ['tablet', 820, 1106], ['desktop', 1440, 900]] as const) test(`every window fits: ${name}`, async ({ page }) => {
  await page.setViewportSize({ width, height }); const open = page.locator('dialog[open]');
  const fits = async (close: string) => {
    await expect(open).toBeVisible(); await expect(btn(page, close)).toBeInViewport({ ratio: 1 });
    const bad = await open.evaluate((d) => { const box = d.getBoundingClientRect(); return [...d.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.right > box.right + 1 || r.left < box.left - 1); }).map((e) => e.outerHTML.slice(0, 80)); }); expect(bad, 'nothing sticks out').toEqual([]);
    expect(await open.locator('.check').evaluateAll((e) => new Set(e.map((x) => Math.round(x.getBoundingClientRect().left))).size), 'the settings share one left edge').toBeLessThanOrEqual(1);
    await open.locator('.scroll').evaluateAll((e) => e.forEach((x) => x.scrollTo(0, 500))); await expect(btn(page, close), 'the way back stays in sight').toBeInViewport({ ratio: 1 }); await btn(page, close).click(); await expect(open).toHaveCount(0);
  };
  await page.goto('./'); await btn(page, 'Credits').click(); await fits('Close'); await btn(page, 'Privacy').click(); await fits('Close'); await jump(page, 'choosing', PER + 1); await btn(page, /^Collection/).click(); await fits('Return to the walk'); await btn(page, 'Settings').click(); await fits('Close'); await btn(page, 'Settings').click(); await btn(page, 'Start a new journey').click(); await fits('Keep my journey');
});
