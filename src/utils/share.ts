import { valuation } from '../game/data';
import { money, type Results } from '../game/results';
import type { Entry } from '../game/state';
import { artwork } from '../game/data';
import type { Artwork } from '../game/types';
import { lang, t, type Lang } from '../i18n';
import { asset } from './asset';
import { hang } from './layout';
import { JOURNEY, resultPage } from './result-pages';

export type Format = 'portrait' | 'story' | 'landscape';
export const SIZE: Record<Format, [number, number]> = { portrait: [1080, 1350], story: [1080, 1920], landscape: [1200, 630] };
const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL?.replace(/\/+$/, '') || null;
/** The address to copy: the published one if it is known, else wherever the game is running. */
export const gameUrl = () => PUBLIC_URL ?? location.origin + location.pathname;
export const shareText = (r: Results) => `${t.share.score(r.found, r.of)}. ${t.share.invite}`;
/** The address of this result: it opens the game, and messages show it with a picture of the score. It holds the language and the score, nothing else. */
export const resultUrl = (r: Results) => (r.of === JOURNEY ? new URL(resultPage(lang, r.found), PUBLIC_URL ? `${PUBLIC_URL}/` : location.href).href : gameUrl());
/** The message to send: the score, every choice in order as in the running head, and the question. It gives no painting away. */
export const message = (r: Results) => [t.share.score(r.found, r.of), r.eras.map((e) => e.marks.map((m) => (m ? '🟩' : '🟫')).join('')).join(' '), t.share.invite].join('\n');

/** Plain links to each network's own page for sharing. No script of theirs is loaded, and nothing is sent before the player presses one. */
const NETWORKS = {
  telegram: ['Telegram', (url: string, text: string) => `https://t.me/share/url?url=${url}&text=${text}`],
  whatsapp: ['WhatsApp', (url: string, text: string) => `https://wa.me/?text=${text}%0A${url}`],
  vk: ['VK', (url: string) => `https://vk.ru/share.php?url=${url}`],
  facebook: ['Facebook', (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${url}`],
  x: ['X', (url: string, text: string) => `https://x.com/intent/tweet?text=${text}&url=${url}`],
} as const;
export type Network = keyof typeof NETWORKS;
/** The networks that people who speak a language use most, in that order. */
const USED: Partial<Record<Lang, Network[]>> = { ru: ['telegram', 'whatsapp', 'vk', 'facebook', 'x'] };
export const networks = (r: Results) => (USED[lang] ?? (['whatsapp', 'telegram', 'facebook', 'x'] as Network[])).map((id) => ({ id, name: NETWORKS[id][0], href: NETWORKS[id][1](encodeURIComponent(resultUrl(r)), encodeURIComponent(message(r))) }));

/** Three paintings from the player's own walls: first the recognized ones, then the most valuable, each by a different artist. */
export function cardPaintings(entries: readonly Entry[]): Artwork[] {
  const worth = (e: Entry) => { const v = valuation(e.artworkId); return v ? v.low + v.high : 0; };
  const best = [...entries].sort((a, b) => Number(b.recognised) - Number(a.recognised) || worth(b) - worth(a)); const picked: Entry[] = [];
  for (const e of best) if (picked.length < 3 && !picked.some((p) => artwork(p.artworkId).artistId === artwork(e.artworkId).artistId)) picked.push(e);
  for (const e of best) if (picked.length < 3 && !picked.includes(e)) picked.push(e);
  return picked.sort((a, b) => entries.indexOf(a) - entries.indexOf(b)).map((e) => artwork(e.artworkId));
}
const load = (src: string) => new Promise<HTMLImageElement | null>((done) => { const i = new Image(); const url = new URL(src, location.href); if (url.origin !== location.origin) i.crossOrigin = 'anonymous'; i.onload = () => done(i); i.onerror = () => done(null); i.src = url.href; });
const INK = '#2a2622', SOFT = '#5a5047', PAPER = '#f3ead9', BURGUNDY = '#6b2433', FOUND = '#5a8a3c';

/** Drawn in the browser. Nothing is uploaded. */
export async function drawCard(format: Format, r: Results, arts: readonly Artwork[]): Promise<Blob> {
  const [W, H] = SIZE[format]; const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const g = canvas.getContext('2d')!;
  const [images] = await Promise.all([Promise.all(arts.map((a) => load(asset(a.images.m.src)))), ...['400', '700'].map((w) => document.fonts.load(`${w} 40px "PT Sans"`, t.title + t.share.invite).catch(() => []))]);
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const tall = format !== 'landscape', m = tall ? 72 : 56, top = format === 'story' ? 200 : 0; // a story keeps its edges free for the buttons of the app
  const area = tall ? { x: m, y: 172 + top, w: W - 2 * m, h: format === 'story' ? 760 : 590 } : { x: m, y: m, w: 570, h: H - 2 * m - 42 };
  const shown = arts.flatMap((a, i) => (images[i] ? [{ a, img: images[i]! }] : []));
  hang(shown.map((s) => s.img.naturalWidth / s.img.naturalHeight), area.w, area.h, tall ? 28 : 20).forEach((b, i) => g.drawImage(shown[i]!.img, area.x + b.x, area.y + b.y, b.w, b.h));
  { // the same marks as in the running head: green where history chose the same painting
    const y = area.y + area.h + (tall ? 34 : 28), h = tall ? 18 : 14, gap = tall ? 7 : 5, wide = tall ? 28 : 18; const n = r.eras.reduce((k, e) => k + e.marks.length, 0), w = (area.w - wide * (r.eras.length - 1) - gap * (n - r.eras.length)) / n; let x = area.x;
    for (const e of r.eras) { for (const found of e.marks) { g.fillStyle = found ? FOUND : BURGUNDY; g.fillRect(x, y, w, h); x += w + gap; } x += wide - gap; }
  }
  const x = tall ? m : area.x + area.w + 48, width = W - x - m;
  /** Writes a paragraph and returns the baseline below it. A word that cannot fit makes the type smaller instead of running off the card. */
  const write = (text: string, y: number, size: number, weight: 400 | 700, color: string, leading = 1.2) => {
    let s = size; const words = text.split(' '); do g.font = `${weight} ${s}px "PT Sans", sans-serif`; while (words.some((w) => g.measureText(w).width > width) && (s -= 2) > 16);
    g.fillStyle = color; const lines: string[] = []; for (const w of words) { const line = lines.length ? `${lines.at(-1)} ${w}` : w; if (lines.length && g.measureText(line).width <= width) lines[lines.length - 1] = line; else lines.push(w); }
    lines.forEach((l, i) => g.fillText(l, x, y + i * s * leading)); return y + lines.length * s * leading;
  };
  const value = r.valued ? t.share.value(money(r.low, r.high)) : null, coverage = t.share.coverage(r.valued, r.of), address = PUBLIC_URL?.replace(/^https?:\/\//, '') ?? null;
  if (tall) {
    const low = area.y + area.h; write(t.title, 118 + top, 50, 700, INK); let y = write(t.share.score(r.found, r.of), low + 154, 84, 700, INK, 1.05); y = write(t.results.titles[r.titleIndex]!, y - 8, 46, 700, BURGUNDY); if (value) { y = write(value, y + 8, 34, 400, INK); y = write(coverage, y - 2, 28, 400, SOFT); }
    write(t.share.invite, low + (address ? 448 : 478), 34, 400, INK, 1.3); if (address) write(address, low + 538, 30, 700, BURGUNDY);
  } else {
    let y = write(t.title, 92, 34, 700, INK, 1.15); y = write(t.share.score(r.found, r.of), y + 44, 58, 700, INK, 1.05); y = write(t.results.titles[r.titleIndex]!, y + 2, 32, 700, BURGUNDY); if (value) { y = write(value, y + 10, 25, 400, INK, 1.25); y = write(coverage, y, 22, 400, SOFT); }
    write(t.share.invite, address ? 498 : 534, 25, 400, INK, 1.3); if (address) write(address, 574, 23, 700, BURGUNDY);
  }
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('The card could not be drawn'))), 'image/png'));
}
