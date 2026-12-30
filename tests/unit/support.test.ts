import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProvider, eventLog, setConsent, setProvider, track } from '../../src/analytics';
import { t } from '../../src/i18n';
import { coverRect, hang } from '../../src/utils/layout';
afterEach(() => { setProvider(createProvider({ provider: 'none' })); setConsent(false); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe('analytics', () => {
  it('sends nothing to a remote service before consent, and does after', () => { const send = vi.fn(); setProvider({ name: 'endpoint', remote: true, send }); track('game_viewed', {}); expect(send).not.toHaveBeenCalled(); setConsent(true); track('sound_toggled', { enabled: true }); expect(send).toHaveBeenCalledOnce(); });
  it('never lets a broken provider reach the game', () => { setProvider({ name: 'console', remote: false, send: () => { throw new Error('blocked'); } }); expect(() => track('game_viewed', {})).not.toThrow(); });
  it('survives a network failure', async () => { const f = vi.fn().mockRejectedValue(new Error('offline')); vi.stubGlobal('fetch', f); setProvider(createProvider({ provider: 'endpoint', endpoint: 'https://example.test/e' })); setConsent(true); track('game_viewed', {}); await new Promise((r) => setTimeout(r, 5)); expect(f).toHaveBeenCalledOnce(); expect(f.mock.calls[0]![1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' }); });
  it('falls back to no provider when no endpoint is given', () => expect(createProvider({ provider: 'endpoint' }).name).toBe('none'));
  it('keeps only a short local log', () => { for (let i = 0; i < 600; i++) track('game_viewed', {}); expect(eventLog.length).toBeLessThanOrEqual(500); });
});
describe('hanging the paintings', () => {
  const shapes = [1.23, 0.76, 1.64, 0.82, 1.35, 1.25];
  for (const [W, H] of [[1340, 560], [900, 640], [358, 520], [760, 250]] as const) for (const n of [4, 5, 6]) it(`${n} paintings in ${W}×${H}: whole, equal, inside and apart`, () => {
    const b = hang(shapes.slice(0, n), W, H, 14); b.forEach((x, i) => { expect(x.w / x.h).toBeCloseTo(shapes[i]!, 3); expect(x.w * x.h).toBeCloseTo(b[0]!.w * b[0]!.h, 0); expect(x.x).toBeGreaterThanOrEqual(-0.5); expect(x.y).toBeGreaterThanOrEqual(-0.5); expect(x.x + x.w).toBeLessThanOrEqual(W + 0.5); expect(x.y + x.h).toBeLessThanOrEqual(H + 0.5); });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = b[i]!, q = b[j]!; expect(p.x + p.w <= q.x + 0.5 || q.x + q.w <= p.x + 0.5 || p.y + p.h <= q.y + 0.5 || q.y + q.h <= p.y + 0.5).toBe(true); } });
  it('maps a point of a cover-fitted picture to the screen', () => { expect(coverRect(1920, 1080, 1920, 1080, 0.6, [0.25, 0.5, 0.75, 1])).toEqual({ left: 480, top: 540, width: 960, height: 540 }); });
});
it('keeps the opening text exactly as commissioned', () => { expect(t.opening.narrative.join('\n\n')).toBe("Paris, the nineteenth century. Along the banks of the Seine, merchants offer paintings by dozens of artists. Some of these works will one day hang in the world's greatest museums. Others will be far less remembered.\n\nYou don't know the artists' names. You don't know their prices. All you have is your eye.\n\nCan you recognize a masterpiece before the world does?"); });
