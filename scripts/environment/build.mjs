// Builds and caches an era: triangle mesh + world-anchored brush strokes. Cached by source hash; idempotent.
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { buildScene } from './scene.js'; import { ERAS } from './styles.js'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { sculptCache, STRIDE, rng, cross, norm, sub, dot, len, add, mul } from './mesh.js';
const here = path.dirname(fileURLToPath(import.meta.url)); export const CACHE = path.resolve(here, '../../.cache/env');
const F = 1104; // focal length in output pixels at 1920 wide
const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const sizeAt = (d, g = 1.25) => 1 + g * ss(26, 2.5, d);
const PATH = []; for (let s = 76; s <= 146; s += 5) PATH.push([s, s % 10 ? 8.5 : 7.3, 1.75]);

export function sampleStrokes(v, groups, style) {
  const r = rng(20261230); const out = []; const recipes = [];
  for (const g of groups) {
    const st = style.stroke?.[g.name] || {}; const L = (st.L ?? g.L ?? 18) * (style.scale ?? 1) * (g.small ? style.smallScale ?? 1 : 1), W = (st.W ?? g.W ?? 6) * (style.scale ?? 1) * (style.aspect ?? 1) * (g.small ? style.smallScale ?? 1 : 1); const cov = (st.cov ?? g.cov ?? 2.5) * (style.cov ?? 1); const grow = st.grow ?? g.grow ?? 1.0; const dirs = st.dirs || g.dirs || [['h', 1]];
    const rid = recipes.length; recipes.push({ name: g.name, grow, brk: st.brk ?? g.brk ?? 0.7, val: st.val ?? g.val ?? 0.8, L, W, jit: st.jit ?? g.jit ?? 0.15, cov, op: st.op ?? style.op ?? 1, leaf: g.name.startsWith('leaf') ? 1 : 0, sky: g.sky ? 1 : 0, water: g.water ? 1 : 0, fig: ['figure', 'horse', 'cab', 'stall-goods', 'stall-pictures', 'easel'].includes(g.name) ? 1 : 0 });
    for (let i = g.start; i < g.start + g.count; i += 3) {
      const o = i * STRIDE; const p = (k) => [v[o + k * STRIDE], v[o + k * STRIDE + 1], v[o + k * STRIDE + 2]], nn = (k) => [v[o + k * STRIDE + 3], v[o + k * STRIDE + 4], v[o + k * STRIDE + 5]]; const a = p(0), b = p(1), c = p(2); const e1 = sub(b, a), e2 = sub(c, a); const ar = len(cross(e1, e2)) / 2; if (!(ar > 1e-9)) continue; const obj = v[o + 12]; const N = nn(0), N1 = nn(1), N2 = nn(2); const fn = norm(cross(e1, e2)); const two = !!g.leaf;
      let need = 0; for (const q of PATH) { let d = 1e9; for (const pt of [a, b, c, [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]]) { const w = sub(pt, q); const l = Math.max(1.6, len(w)); if (l < d) d = l; } const cen = [(a[0] + b[0] + c[0]) / 3 - q[0], (a[1] + b[1] + c[1]) / 3 - q[1], (a[2] + b[2] + c[2]) / 3 - q[2]]; if (!g.sky && cen[0] * 0.8 + cen[1] * 0.6 < -6 && len(cen) > 14) continue; const cs = Math.max(0.14, Math.abs(dot(fn, norm(cen)))); if (!g.sky && dot(N, cen) > 0.25 * len(cen) && dot(N1, cen) > 0.25 * len(cen)) continue; const k = sizeAt(d, grow); need = Math.max(need, (cov * (F / d) ** 2 * cs) / (L * W * k * k)); }
      need *= 1.25; if (!need) continue; const cnt = need * ar; let n = Math.floor(cnt) + (r() < cnt % 1 ? 1 : 0);
      while (n--) { let x = r(), y = r(); if (x + y > 1) { x = 1 - x; y = 1 - y; } let P = add(a, add(mul(e1, x), mul(e2, y))); const n0 = norm([0, 1, 2].map((k) => N[k] * (1 - x - y) + N1[k] * x + N2[k] * y)); let w = r(), d = dirs[0][0]; for (const [t, k] of dirs) { if (w < k) { d = t; break; } w -= k; d = t; }
        let D; const up = [0, 0, 1]; if (d === 'h') D = Math.abs(n0[2]) > 0.95 ? [1, 0, 0] : norm(cross(up, n0)); else if (d === 'v') { D = Math.abs(n0[2]) > 0.95 ? [0, 1, 0] : norm(sub(up, mul(n0, n0[2]))); } else if (d === 's') D = [1, 0, 0]; else if (d === 't') D = [0.35, 1, 0]; else if (d === 'leaf') D = norm([r() - 0.5, r() - 0.5, -0.25 - r() * 0.6]); else if (d === 'sky') D = norm(cross(up, n0)); else if (d === 'swirl') { const q = Math.atan2(P[1], P[0]) * 9, z = P[2] / 150; D = norm(add(mul(norm(cross(up, n0)), Math.cos(Math.sin(q) * 1.6 + z)), mul(up, Math.sin(Math.cos(q * 0.7 + z) * 1.9)))); } else D = norm([r() - 0.5, r() - 0.5, r() - 0.5]);
        if (g.spread) { const e = (r() * 2 - 0.6) * g.spread; P = [P[0] + n0[0] * e + (r() - 0.5) * 0.12, P[1] + n0[1] * e + (r() - 0.5) * 0.12, P[2] + n0[2] * e * 0.7]; }
        out.push(P[0], P[1], P[2], obj, n0[0], n0[1], n0[2], need, D[0], D[1], D[2], rid + Math.min(0.999, r())); }
    }
  }
  return { strokes: new Float32Array(out), recipes };
}
const FIG = path.join(CACHE, 'figures'); const figFile = (k) => path.join(FIG, createHash('sha1').update(k).digest('hex').slice(0, 16) + '.bin');
sculptCache.get = (k) => { const f = figFile(k); if (!fs.existsSync(f)) return null; const b = fs.readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
sculptCache.set = (k, v) => { fs.mkdirSync(FIG, { recursive: true }); fs.writeFileSync(figFile(k), Buffer.from(v.buffer)); };
// Stroke sampling is split across threads by group; recipes keep their global index.
if (!isMainThread) { const { sab, groups, style, k, n } = workerData; const v = new Float32Array(sab); const load = groups.map((g, i) => [i, g.count]).sort((a, b) => b[1] - a[1]); const mine = new Set(load.filter((_, i) => i % n === k).map((x) => x[0])); const { strokes, recipes } = sampleStrokes(v, groups.map((g, i) => (mine.has(i) ? g : { ...g, count: 0 })), style); parentPort.postMessage({ strokes, recipes }, [strokes.buffer]); }
const sampleParallel = async (v, groups, style, n = 4) => { const sab = new SharedArrayBuffer(v.byteLength); new Float32Array(sab).set(v); const parts = await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { sab, groups, style, k, n } }); w.once('message', ok); w.once('error', no); }))); const strokes = new Float32Array(parts.reduce((a, p) => a + p.strokes.length, 0)); let o = 0; for (const p of parts) { strokes.set(p.strokes, o); o += p.strokes.length; } return { strokes, recipes: parts[0].recipes }; };
export async function buildEra(name) {
  const era = ERAS[name]; const src = ['mesh.js', 'figures.js', 'cathedral.js', 'scene.js', 'build.mjs'].map((f) => fs.readFileSync(path.join(here, f))); const geo = createHash('sha1').update(Buffer.concat(src)).update(JSON.stringify(era.scene) + JSON.stringify(era.paint.build)).digest('hex').slice(0, 10); const dir = path.join(CACHE, `${name}-${geo}`);
  if (fs.existsSync(path.join(dir, 'meta.json'))) return dir;
  fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now(); const { mesh, actors } = buildScene(era.scene); const v = mesh.data(); const t1 = Date.now(); const { strokes, recipes } = await sampleParallel(v, mesh.groups, era.paint.build || {});
  fs.writeFileSync(path.join(dir, 'mesh.bin'), Buffer.from(v.buffer)); fs.writeFileSync(path.join(dir, 'strokes.bin'), Buffer.from(strokes.buffer)); fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ era: name, groups: mesh.groups.map(({ name, start, count, sky, water }) => ({ name, start, count, sky, water })), actors, recipes, verts: v.length / STRIDE, strokes: strokes.length / 12 }));
  console.log(`${name}: ${v.length / STRIDE / 3} tris, ${strokes.length / 12} strokes; scene ${t1 - t0} ms, strokes ${Date.now() - t1} ms`); return dir;
}
if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) await Promise.all((process.argv[2] ? process.argv.slice(2) : ['impressionism']).map(buildEra));
