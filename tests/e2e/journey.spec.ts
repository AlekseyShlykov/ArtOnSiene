import { ALL, begin, btn, events, expect, jump, loaded, paintings, PER, PRICE, QUESTION, saved, targets, test, valued, works } from './helpers';
const count = (log: { name: string }[], n: string) => log.filter((e) => e.name === n).length;

test.describe('a whole journey', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width: 1440, height: 900 } });
  test('every choice through four periods, then the results', async ({ page }) => {
    test.setTimeout(180_000); await begin(page); const plan = (await saved(page)).chapters; const picked: string[] = []; let found = 0, n = 0;
    for (const [c, chapter] of plan.entries()) {
      await expect(page.locator('.intro .prose p')).toHaveCount(3); await btn(page, 'Start walking').click(); await expect(page.locator('.stage')).toHaveAttribute('data-era', chapter.chapterId);
      for (const [i, { roundId, order }] of chapter.rounds.entries()) {
        n++; await expect(page.getByRole('heading', { name: QUESTION })).toBeVisible(); await expect(paintings(page)).toHaveCount(order.length); await expect(page.locator('.hud .progress')).toContainText(`${n} of ${ALL}`);
        // nothing on the page, not even hidden, may name a work or an artist before the choice
        const html = await page.locator('.choosing').evaluate((e) => e.outerHTML); for (const id of order) { const w = works.get(id)!; for (const s of [w.title, w.artist, w.institution, w.note, `"${id}"`]) expect(html, `leak: ${s}`).not.toContain(s); }
        const right = n % 3 === 0; const at = right ? order.indexOf(targets[roundId]!) : (order.indexOf(targets[roundId]!) + 1) % order.length; if (right) found++; picked.push(order[at]!);
        await expect(btn(page, 'Take it home')).toBeDisabled(); await paintings(page).nth(at).click(); await btn(page, 'Take it home').click();
        await expect(page.getByRole('heading', { name: right ? 'You spotted a masterpiece.' : 'History made a different choice.' })).toBeVisible(); await expect(page.locator('.reveal')).toContainText(works.get(targets[roundId]!)!.title); expect(await page.locator('body').innerText()).not.toMatch(PRICE);
        await btn(page, i < PER - 1 ? 'Continue along the Seine' : c < 3 ? 'Finish this walk' : 'See your collection').click();
      }
      if (c < 3) { await expect(page.locator('.summary .score')).toContainText(`of ${PER} recognized by history`); await expect(page.locator('.summary .thumbs > li')).toHaveCount(PER); expect(await page.locator('body').innerText()).not.toMatch(PRICE); await btn(page, /^Walk on to \d{4}$/).click(); }
    }
    await expect(page.locator('.results .figure').first()).toContainText(`${found} / ${ALL}`); const list = page.locator('.results .gallery > li'); await expect(list).toHaveCount(ALL); for (const [i, id] of picked.entries()) await expect(list.nth(i)).toContainText(works.get(id)!.title); await expect(page.locator('.results .gallery .mark')).toHaveCount(found);
    const priced = picked.filter((id) => valued.has(id)).length; await expect(page.locator('.results .gallery .price:not(.dim)')).toHaveCount(priced); await expect(page.locator('.results .gallery .price.dim')).toHaveCount(ALL - priced);
    const log = await events(page); for (const e of ['walk_started', 'walk_completed', 'merchant_approached', 'round_viewed', 'artwork_selected', 'round_completed']) expect(count(log, e), e).toBe(ALL); for (const e of ['chapter_intro_viewed', 'chapter_started', 'chapter_completed']) expect(count(log, e), e).toBe(4); for (const e of ['game_viewed', 'game_started', 'game_completed']) expect(count(log, e), e).toBe(1);
    const levels = log.filter((e) => e.name === 'round_viewed').map((e) => e.difficulty_level as number); expect(levels).toHaveLength(ALL); levels.forEach((l, i) => { if (i % PER) expect(l, 'each choice is harder than the one before').toBeGreaterThan(levels[i - 1]!); }); expect(log.find((e) => e.name === 'game_completed')).toMatchObject({ total_score: found, valuation_coverage: priced / ALL });
  });
});
test('one period on foot: the films play and the paintings appear without another click', async ({ page }) => {
  test.setTimeout(90_000); const films: string[] = []; page.on('request', (r) => { if (r.url().endsWith('.mp4')) films.push(r.url()); }); await page.setViewportSize({ width: 1440, height: 900 }); await begin(page); await btn(page, 'Start walking').click();
  for (let i = 0; i < PER; i++) { await expect(page.getByRole('heading', { name: QUESTION })).toBeVisible({ timeout: 20_000 }); await expect(page.locator('.stage')).toHaveAttribute('data-stop', String(i + 1)); await loaded(page); await paintings(page).first().click(); await btn(page, 'Take it home').click(); await btn(page, i < PER - 1 ? 'Continue along the Seine' : 'Finish this walk').click(); }
  await expect(btn(page, 'Walk on to 1886')).toBeVisible(); const walks = (await events(page)).filter((e) => e.name === 'walk_completed').map((e) => e.transition_duration_ms as number); expect(walks).toHaveLength(PER); for (const ms of walks) { expect(ms).toBeGreaterThan(3000); expect(ms).toBeLessThan(9000); }
  const beyond = films.filter((u) => { const [, kind, at] = /-(walk|idle)(\d)\.mp4$/.exec(u)!; return Number(at) > (kind === 'walk' ? PER - 1 : PER); }); expect(films.length).toBeGreaterThan(0); expect(beyond, 'nothing past the last stall is downloaded').toEqual([]);
});
test('the next period takes over the same view', async ({ page }) => {
  await jump(page, 'summary', PER - 1); await btn(page, 'Walk on to 1886').click(); await expect(page.getByRole('heading', { name: 'Impressionism' })).toBeVisible(); await expect(page.locator('.stage')).toHaveAttribute('data-era', 'impressionism'); await expect(page.locator('.layer.ghost')).toBeVisible(); await expect(page.locator('.layer.ghost')).toHaveCount(0, { timeout: 12_000 }); await expect(page.locator('.hud .progress')).toContainText(`${PER + 1} of ${ALL}`);
});
test('a reload keeps the same stalls, the same order and the same choices', async ({ page }) => {
  await jump(page, 'choosing', PER + 1); await loaded(page); const order = () => paintings(page).evaluateAll((e) => e.map((x) => x.querySelector('img')!.getAttribute('src')!.split('-')[0])); const a = await order(), s = await saved(page); await page.reload(); await btn(page, 'Continue journey').click(); await loaded(page); expect(await order()).toEqual(a); expect((await saved(page)).chapters).toEqual(s.chapters); expect((await saved(page)).picks).toEqual(s.picks);
});
test('a reload in the middle of a walk finishes that walk', async ({ page }) => { await begin(page); await btn(page, 'Start walking').click(); await expect(page.locator('.stage[data-walking]')).toBeVisible(); await page.waitForTimeout(700); await page.reload(); await btn(page, 'Continue journey').click(); await expect(page.getByRole('heading', { name: QUESTION })).toBeVisible({ timeout: 15_000 }); });
test('starting again asks first, then gives new stalls', async ({ page }) => {
  await jump(page, 'results', ALL - 1); const a = await saved(page); await btn(page, 'Start a new journey').click(); await btn(page, 'Keep my journey').click(); expect((await saved(page)).picks).toEqual(a.picks); await btn(page, 'Start a new journey').click(); await page.getByRole('dialog').getByRole('button', { name: 'Start a new journey' }).click(); await btn(page, 'Start walking').waitFor(); const b = await saved(page); expect(b.picks).toEqual({}); expect(b.seed).not.toBe(a.seed);
  const ids = (s: typeof a) => s.chapters.flatMap((c) => c.rounds.map((r) => r.roundId)); expect(ids(b).filter((x) => ids(a).includes(x))).toEqual([]);
});
test('a damaged save is explained and replaced', async ({ page }) => { await page.addInitScript(() => { if (!sessionStorage.getItem('x')) { localStorage.setItem('before-they-were-masterpieces.save', '{"v":2,"seed":'); sessionStorage.setItem('x', '1'); } }); await page.goto('./'); await expect(page.getByText('Your saved journey could not be read')).toBeVisible(); await btn(page, 'Begin your journey').click(); await expect(btn(page, 'Start walking')).toBeVisible(); });
