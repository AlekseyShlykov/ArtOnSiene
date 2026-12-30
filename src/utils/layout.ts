export interface Box { x: number; y: number; w: number; h: number }
/** Hangs 4–6 paintings of any shape in rows, all with the same area, as large as the wall allows. Nothing is cropped and no painting is favoured by size. */
export function hang(aspects: readonly number[], W: number, H: number, gap: number): Box[] {
  const n = aspects.length; if (!n || W <= 0 || H <= 0) return aspects.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
  const dims = (a: number) => aspects.map((r) => ({ w: a * Math.sqrt(r), h: a / Math.sqrt(r) })); let best = { a: 0, score: 0, rows: [[...aspects.keys()]] };
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const rows: number[][] = [[0]]; for (let i = 1; i < n; i++) (mask >> (i - 1)) & 1 ? rows.push([i]) : rows[rows.length - 1]!.push(i);
    const fits = (a: number) => { const d = dims(a); let y = gap * (rows.length - 1); for (const r of rows) { if (r.reduce((s, i) => s + d[i]!.w, gap * (r.length - 1)) > W) return false; y += Math.max(...r.map((i) => d[i]!.h)); } return y <= H; };
    let lo = 0, hi = Math.sqrt(W * H); for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
    const counts = rows.map((r) => r.length); const score = lo * (1 - 0.1 * (Math.max(...counts) - Math.min(...counts))); // a small loss of size is worth an even hang
    if (score > best.score * 1.001) best = { a: lo, score, rows };
  }
  const d = dims(best.a), out: Box[] = new Array(n); const hs = best.rows.map((r) => Math.max(...r.map((i) => d[i]!.h))); let y = Math.max(0, (H - hs.reduce((s, v) => s + v, gap * (hs.length - 1))) / 2);
  best.rows.forEach((r, k) => { const rw = r.reduce((s, i) => s + d[i]!.w, 0), space = Math.min(gap * 2.4, (W - rw) / (r.length + 1)); const g = r.length > 1 ? Math.max(gap, space) : 0; let x = (W - rw - g * (r.length - 1)) / 2; for (const i of r) { out[i] = { x, y: y + (hs[k]! - d[i]!.h) / 2, ...d[i]! }; x += d[i]!.w + g; } y += hs[k]! + gap; });
  return out;
}
