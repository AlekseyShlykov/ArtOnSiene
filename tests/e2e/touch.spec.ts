import { ALL, begin, btn, expect, jump, loaded, paintings, PER, test } from './helpers';
// A phone in the hand: touch only, no mouse, no keyboard.
test.use({ viewport: { width: 393, height: 660 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const tap = (page: Parameters<typeof btn>[0], name: string) => btn(page, name).tap();
test('a round on a phone: the tall film plays, one tap chooses, one tap takes it home', async ({ page }) => {
  await page.goto('./'); await tap(page, 'Begin your journey'); await tap(page, 'Start walking'); await expect(page.locator('.stage')).toHaveAttribute('data-framing', 'tall');
  const film = page.locator('.walk.on'); await expect(film).toHaveAttribute('src', /tall-walk0\.mp4$/); await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.5);
  await loaded(page); await paintings(page).nth(2).tap(); await tap(page, 'Take it home'); await tap(page, 'Continue along the Seine'); await expect(page.locator('.stage')).toHaveAttribute('data-stop', '1'); await loaded(page); await expect(page.locator('.hud .progress')).toContainText(`2 of ${ALL}`);
});
test('turning the phone keeps the choice and shows every painting again', async ({ page }) => {
  await jump(page, 'choosing', PER + 1); await loaded(page); await paintings(page).nth(1).tap();
  for (const [width, height] of [[740, 324], [393, 660]] as const) {
    await page.setViewportSize({ width, height }); await expect(page.locator('.stage')).toHaveAttribute('data-framing', width > height ? 'wide' : 'tall'); await expect(paintings(page).nth(1)).toHaveAttribute('aria-pressed', 'true'); await expect(btn(page, 'Take it home')).toBeInViewport({ ratio: 1 });
    await expect.poll(() => paintings(page).evaluateAll((e) => e.every((x) => { const r = x.getBoundingClientRect(); return r.width > 40 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }))).toBe(true);
  }
});
test('a phone that refuses to play films, as in low power mode, still arrives at the stall', async ({ page }) => {
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('refused', 'NotAllowedError')); });
  await begin(page); await tap(page, 'Start walking'); await expect(page.locator('.layer.mid.on')).toBeVisible(); await loaded(page); await expect(paintings(page).first()).toBeVisible();
});
test('with data saving on, no film is downloaded', async ({ page }) => {
  const films: string[] = []; page.on('request', (r) => { if (r.url().endsWith('.mp4')) films.push(r.url()); }); await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  await begin(page); await tap(page, 'Start walking'); await loaded(page); await expect(paintings(page).first()).toBeVisible(); expect(films).toEqual([]);
});
test('it can be put on the home screen', async ({ page }) => {
  await page.goto('./'); const m = await page.evaluate(async () => { const at = document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href; const j = await (await fetch(at)).json(); const ok = await Promise.all([...j.icons.map((i: { src: string }) => i.src), 'apple-touch-icon.png'].map(async (s: string) => (await createImageBitmap(await (await fetch(new URL(s, at))).blob())).width)); return { name: j.name, display: j.display, start: j.start_url, ok }; });
  expect(m).toEqual({ name: 'Before They Were Masterpieces', display: 'standalone', start: './', ok: [192, 512, 180] });
});
