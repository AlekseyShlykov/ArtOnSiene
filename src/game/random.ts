/** mulberry32: small, fast, and identical in every browser, so a seed always rebuilds the same journey. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const pickInt = (r: () => number, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export function shuffle<T>(r: () => number, list: readonly T[]): T[] { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; }
export const newSeed = () => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0]!; };
