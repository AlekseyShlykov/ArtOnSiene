import { valuation } from '../game/data';
import { money, type Results } from '../game/results';
import type { Entry } from '../game/state';
import { artwork } from '../game/data';
import type { Artwork } from '../game/types';
import { t } from '../i18n';
import { asset } from './asset';
import { hang } from './layout';

export type Format = 'portrait' | 'landscape';
export const SIZE: Record<Format, [number, number]> = { portrait: [1080, 1350], landscape: [1200, 630] };
const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL?.replace(/\/+$/, '') || null;
/** The address to copy: the published one if it is known, else wherever the game is running. */
export const gameUrl = () => PUBLIC_URL ?? location.origin + location.pathname;
export const shareText = (r: Results) => `${t.share.score(r.found, r.of)}. ${t.share.invite}`;

/** Three paintings from the player's own walls: first the recognized ones, then the most valuable, each by a different artist. */
export function cardPaintings(entries: readonly Entry[]): Artwork[] {
  const worth = (e: Entry) => { const v = valuation(e.artworkId); return v ? v.low + v.high : 0; };
  const best = [...entries].sort((a, b) => Number(b.recognised) - Number(a.recognised) || worth(b) - worth(a)); const picked: Entry[] = [];
  for (const e of best) if (picked.length < 3 && !picked.some((p) => artwork(p.artworkId).artistId === artwork(e.artworkId).artistId)) picked.push(e);
  for (const e of best) if (picked.length < 3 && !picked.includes(e)) picked.push(e);
  return picked.sort((a, b) => entries.indexOf(a) - entries.indexOf(b)).map((e) => artwork(e.artworkId));
}
const load = (src: string) => new Promise<HTMLImageElement | null>((done) => { const i = new Image(); const url = new URL(src, location.href); if (url.origin !== location.origin) i.crossOrigin = 'anonymous'; i.onload = () => done(i); i.onerror = () => done(null); i.src = url.href; });
const INK = '#2a2622', SOFT = '#5a5047', PAPER = '#f3ead9', BURGUNDY = '#6b2433';

/** Drawn in the browser. Nothing is uploaded. */
export async function drawCard(format: Format, r: Results, arts: readonly Artwork[]): Promise<Blob> {
  const [W, H] = SIZE[format]; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const g = canvas.getContext('2d')!;
  const [images] = await Promise.all([Promise.all(arts.map((a) => load(asset(a.images.m.src)))), ...['400', '700'].map((w) => document.fonts.load(`${w} 40px "PT Sans"`, t.title + t.share.invite).catch(() => []))]);
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const tall = format === 'portrait', m = tall ? 72 : 56; const area = tall ? { x: m, y: 172, w: W - 2 * m, h: 640 } : { x: m, y: m, w: 570, h: H - 2 * m };
  const shown = arts.flatMap((a, i) => (images[i] ? [{ a, img: images[i]! }] : []));
  hang(shown.map((s) => s.img.naturalWidth / s.img.naturalHeight), area.w, area.h, tall ? 28 : 20).forEach((b, i) => g.drawImage(shown[i]!.img, area.x + b.x, area.y + b.y, b.w, b.h));
  const x = tall ? m : area.x + area.w + 48, width = W - x - m;
  /** Writes a paragraph and returns the baseline below it. A word that cannot fit makes the type smaller instead of running off the card. */
  const write = (text: string, y: number, size: number, weight: 400 | 700, color: string, leading = 1.2) => {
    let s = size; const words = text.split(' '); do g.font = `${weight} ${s}px "PT Sans", sans-serif`; while (words.some((w) => g.measureText(w).width > width) && (s -= 2) > 16);
    g.fillStyle = color; const lines: string[] = []; for (const w of words) { const line = lines.length ? `${lines.at(-1)} ${w}` : w; if (lines.length && g.measureText(line).width <= width) lines[lines.length - 1] = line; else lines.push(w); }
    lines.forEach((l, i) => g.fillText(l, x, y + i * s * leading)); return y + lines.length * s * leading;
  };
  const value = r.valued ? t.share.value(money(r.low, r.high)) : null, coverage = t.share.coverage(r.valued, r.of), address = PUBLIC_URL?.replace(/^https?:\/\//, '') ?? null;
  if (tall) {
    write(t.title, 118, 50, 700, INK); let y = write(t.share.score(r.found, r.of), 916, 84, 700, INK, 1.05); y = write(t.results.titles[r.titleIndex]!, y - 8, 46, 700, BURGUNDY); if (value) { y = write(value, y + 8, 34, 400, INK); y = write(coverage, y - 2, 28, 400, SOFT); }
    write(t.share.invite, address ? 1210 : 1240, 34, 400, INK, 1.3); if (address) write(address, 1300, 30, 700, BURGUNDY);
  } else {
    let y = write(t.title, 92, 34, 700, INK, 1.15); y = write(t.share.score(r.found, r.of), y + 44, 58, 700, INK, 1.05); y = write(t.results.titles[r.titleIndex]!, y + 2, 32, 700, BURGUNDY); if (value) { y = write(value, y + 10, 25, 400, INK, 1.25); y = write(coverage, y, 22, 400, SOFT); }
    write(t.share.invite, address ? 498 : 534, 25, 400, INK, 1.3); if (address) write(address, 574, 23, 700, BURGUNDY);
  }
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('The card could not be drawn'))), 'image/png'));
}
