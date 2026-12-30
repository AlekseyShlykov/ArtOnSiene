import { t } from '../i18n';
import { artwork, valuation } from './data';
import type { Entry } from './state';
import type { Artwork, Save } from './types';

export interface EraResult { chapterId: string; found: number; of: number }
export interface Results {
  found: number; of: number; chance: number; titleIndex: number; artists: number; often: { artist: string; times: number } | null; eras: EraResult[];
  low: number; high: number; valued: number; best: { art: Artwork; low: number; high: number } | null;
}
/** Expected score of a player who chooses at random, from the number of paintings actually shown. */
export const chanceScore = (s: Save) => s.chapters.reduce((n, c) => n + c.rounds.reduce((m, r) => m + 1 / r.order.length, 0), 0);
/** Five playful titles. The first covers everything up to about what chance would give. */
export const titleIndex = (found: number, of: number) => { const k = of ? found / of : 0; return k <= 0.2 ? 0 : k <= 0.4 ? 1 : k <= 0.6 ? 2 : k <= 0.8 ? 3 : 4; };

export function results(s: Save, entries: readonly Entry[]): Results {
  const found = entries.filter((e) => e.recognised).length;
  const count = new Map<string, number>(); for (const e of entries) { const a = artwork(e.artworkId).artist; count.set(a, (count.get(a) ?? 0) + 1); }
  const top = [...count].sort((a, b) => b[1] - a[1]);
  const often = top[0] && top[0][1] > 1 && top[0][1] > (top[1]?.[1] ?? 0) ? { artist: top[0][0], times: top[0][1] } : null; // a tie is no favorite
  const priced = entries.flatMap((e) => { const v = valuation(e.artworkId); return v ? [{ art: artwork(e.artworkId), low: v.low, high: v.high }] : []; });
  const best = [...priced].sort((a, b) => b.low + b.high - a.low - a.high)[0] ?? null;
  const eras = s.chapters.map((c) => ({ chapterId: c.chapterId, found: entries.filter((e) => e.chapterId === c.chapterId && e.recognised).length, of: c.rounds.length }));
  return { found, of: entries.length, chance: chanceScore(s), titleIndex: titleIndex(found, entries.length), artists: count.size, often, eras, low: priced.reduce((n, p) => n + p.low, 0), high: priced.reduce((n, p) => n + p.high, 0), valued: priced.length, best };
}

const twoDigits = (v: number) => { if (v <= 0) return 0; const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
/** "$12–24 million", "$40,000–90,000", "$800,000–$1.5 million", written as the player's language writes it. Two significant digits: anything finer would be false precision. The space before the unit does not break. */
export function money(low: number, high: number): string {
  const a = twoDigits(low), b = twoDigits(high), m = t.money;
  const unitOf = (v: number) => (v >= 1e9 && m.billion ? 1e9 : v >= 1e6 ? 1e6 : 1); const number = (v: number) => (v / unitOf(v)).toLocaleString(t.locale, { maximumFractionDigits: 1 });
  const write = (s: string, v: number) => { const u = unitOf(v); return u === 1e9 ? m.billion!(s, v / u) : u === 1e6 ? m.million(s, v / u) : m.plain(s); };
  if (a === b) return write(number(a), a);
  return unitOf(a) === unitOf(b) ? write(`${number(a)}–${number(b)}`, b) : `${write(number(a), a)}${m.to}${write(number(b), b)}`;
}
