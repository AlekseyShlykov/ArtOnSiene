// Minimal geometry kit for the offline painting studio (never shipped with the game).
// Route frame, metres: s = along the quay (walking direction, WNW), t = toward the river (right), z = up.

export const MAT = { FLAT: 0, STONE: 1, GLASS: 2, LEAD: 3, HOUSE: 4, ROOF: 5, PAVE: 6, ROAD: 7, WATER: 8, LEAF: 9, BARK: 10, WOOD: 11, CLOTH: 12, SKIN: 13, CANVAS: 14, BOOKS: 15, IRON: 16, QUAY: 17, GRASS: 18, SHOP: 19, STEAM: 20 };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a, b, k) => a + (b - a) * k;
export const hex = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

// Vertex layout: pos3 nrm3 uv2 col3 mat1 obj1 seed1 = 14 floats
export const STRIDE = 14;

export class Mesh {
  constructor() { this.v = []; this.groups = []; this.cur = null; this.obj = 0; this.xf = null; }
  // A group carries the stroke recipe used when its surfaces are painted.
  group(name, recipe = {}) { this.end(); this.cur = { name, start: this.v.length / STRIDE, ...recipe }; this.groups.push(this.cur); return this; }
  end() { if (this.cur) { this.cur.count = this.v.length / STRIDE - this.cur.start; this.cur = null; } }
  push(xf) { const p = this.xf; this.xf = p ? { p: (q) => p.p(xf.p(q)), n: (q) => p.n(xf.n(q)) } : xf; return () => { this.xf = p; }; }
  tri(a, b, c, m, col, o = {}) {
    let { na, nb, nc, uva = [0, 0], uvb = [0, 0], uvc = [0, 0], seed = 0 } = o;
    if (!na) { na = nb = nc = norm(cross(sub(b, a), sub(c, a))); if (o.face && dot(na, o.face) < 0) na = nb = nc = mul(na, -1); }
    const x = this.xf; const P = x ? x.p : (q) => q; const N = x ? x.n : (q) => q;
    const w = (p, n, uv, cl) => { const pp = P(p), nn = N(n); this.v.push(pp[0], pp[1], pp[2], nn[0], nn[1], nn[2], uv[0], uv[1], cl[0], cl[1], cl[2], m, this.obj, seed); };
    w(a, na, uva, o.ca || col); w(b, nb, uvb, o.cb || col); w(c, nc, uvc, o.cc || col);
  }
  quad(a, b, c, d, m, col, o = {}) {
    const w = len(sub(b, a)), h = len(sub(d, a)); const u0 = o.u0 || 0, v0 = o.v0 || 0;
    const W = o.unit ? 1 : w, H = o.unit ? 1 : h;
    this.tri(a, b, c, m, col, { ...o, uva: [u0, v0], uvb: [u0 + W, v0], uvc: [u0 + W, v0 + H] });
    this.tri(a, c, d, m, col, { ...o, uva: [u0, v0], uvb: [u0 + W, v0 + H], uvc: [u0, v0 + H] });
  }
  box(s0, s1, t0, t1, z0, z1, m, col, o = {}) {
    const q = (a, b, c, d, f) => this.quad(a, b, c, d, m, col, { ...o, face: f });
    const sk = o.skip || '';
    if (!sk.includes('t-')) q([s0, t0, z0], [s1, t0, z0], [s1, t0, z1], [s0, t0, z1], [0, -1, 0]);
    if (!sk.includes('t+')) q([s0, t1, z0], [s1, t1, z0], [s1, t1, z1], [s0, t1, z1], [0, 1, 0]);
    if (!sk.includes('s-')) q([s0, t0, z0], [s0, t1, z0], [s0, t1, z1], [s0, t0, z1], [-1, 0, 0]);
    if (!sk.includes('s+')) q([s1, t0, z0], [s1, t1, z0], [s1, t1, z1], [s1, t0, z1], [1, 0, 0]);
    if (!sk.includes('z+')) this.quad([s0, t0, z1], [s1, t0, z1], [s1, t1, z1], [s0, t1, z1], o.topMat ?? m, o.topCol ?? col, { ...o, face: [0, 0, 1] });
  }
  // vertical wall between two plan points
  wall(a, b, z0, z1, m, col, o = {}) { this.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], m, col, o); }
  prism(poly, z0, z1, m, col, o = {}) {
    let c = [0, 0]; for (const p of poly) { c[0] += p[0] / poly.length; c[1] += p[1] / poly.length; }
    let u = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length]; const mid = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1], 0];
      let n = [-(b[1] - a[1]), b[0] - a[0], 0]; if (dot(n, mid) < 0) n = mul(n, -1);
      this.wall(a, b, z0, z1, m, col, { ...o, face: n, u0: u }); u += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    if (!o.noTop) for (let i = 1; i < poly.length - 1; i++) this.tri([...poly[0], z1], [...poly[i], z1], [...poly[i + 1], z1], o.topMat ?? m, o.topCol ?? col, { face: [0, 0, 1], uva: poly[0], uvb: poly[i], uvc: poly[i + 1], seed: o.seed });
  }
  cone(poly, z0, apex, m, col, o = {}) {
    let c = [0, 0]; for (const p of poly) { c[0] += p[0] / poly.length; c[1] += p[1] / poly.length; }
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; this.tri([...a, z0], [...b, z0], apex, m, col, { ...o, face: [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1], 0.3], uvb: [1, 0], uvc: [0.5, 3] }); }
  }
  // tapered tube along a polyline [{p,r}]
  tube(pts, m, col, o = {}) {
    const N = o.sides || 8; const rings = pts.map((k, i) => {
      const a = pts[Math.max(0, i - 1)].p, b = pts[Math.min(pts.length - 1, i + 1)].p; const d = norm(sub(b, a));
      const x = norm(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), y = cross(d, x);
      return Array.from({ length: N }, (_, j) => { const g = (j / N) * 6.28318; const n = add(mul(x, Math.cos(g)), mul(y, Math.sin(g))); return { p: add(k.p, mul(n, k.r)), n }; });
    });
    let v = 0;
    for (let i = 0; i < rings.length - 1; i++) {
      const h = len(sub(pts[i + 1].p, pts[i].p));
      for (let j = 0; j < N; j++) { const a = rings[i][j], b = rings[i][(j + 1) % N], c = rings[i + 1][(j + 1) % N], d = rings[i + 1][j];
        this.tri(a.p, b.p, c.p, m, col, { na: a.n, nb: b.n, nc: c.n, uva: [j / N, v], uvb: [(j + 1) / N, v], uvc: [(j + 1) / N, v + h], seed: o.seed });
        this.tri(a.p, c.p, d.p, m, col, { na: a.n, nb: c.n, nc: d.n, uva: [j / N, v], uvb: [(j + 1) / N, v + h], uvc: [j / N, v + h], seed: o.seed }); }
      v += h;
    }
  }
  ball(c, r, m, col, o = {}) { // ellipsoid; r scalar or [rs,rt,rz]
    const R = Array.isArray(r) ? r : [r, r, r]; const A = o.a || 7, B = o.b || 5;
    const P = (i, j) => { const th = (i / A) * 6.28318, ph = (j / B) * 3.14159; const n = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)]; return { p: [c[0] + n[0] * R[0], c[1] + n[1] * R[1], c[2] + n[2] * R[2]], n: norm([n[0] / R[0], n[1] / R[1], n[2] / R[2]]) }; };
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = P(i, j), b = P(i + 1, j), cc = P(i + 1, j + 1), d = P(i, j + 1);
      if (j > 0) this.tri(a.p, b.p, cc.p, m, col, { na: a.n, nb: b.n, nc: cc.n, seed: o.seed }); if (j < B - 1) this.tri(a.p, cc.p, d.p, m, col, { na: a.n, nb: cc.n, nc: d.n, seed: o.seed }); }
  }
  gable(s0, s1, t0, t1, z0, zr, axis, m, col, o = {}) { // ridge along 's' or 't'
    if (axis === 's') { const r = (t0 + t1) / 2; this.quad([s0, t0, z0], [s1, t0, z0], [s1, r, zr], [s0, r, zr], m, col, { ...o, face: [0, -1, 1] }); this.quad([s0, t1, z0], [s1, t1, z0], [s1, r, zr], [s0, r, zr], m, col, { ...o, face: [0, 1, 1] });
      for (const s of [s0, s1]) this.tri([s, t0, z0], [s, t1, z0], [s, r, zr], o.endMat ?? m, o.endCol ?? col, { face: [s === s0 ? -1 : 1, 0, 0], uvb: [t1 - t0, 0], uvc: [(t1 - t0) / 2, zr - z0] }); }
    else { const r = (s0 + s1) / 2; this.quad([s0, t0, z0], [s0, t1, z0], [r, t1, zr], [r, t0, zr], m, col, { ...o, face: [-1, 0, 1] }); this.quad([s1, t0, z0], [s1, t1, z0], [r, t1, zr], [r, t0, zr], m, col, { ...o, face: [1, 0, 1] });
      for (const t of [t0, t1]) this.tri([s0, t, z0], [s1, t, z0], [r, t, zr], o.endMat ?? m, o.endCol ?? col, { face: [0, t === t0 ? -1 : 1, 0], uvb: [s1 - s0, 0], uvc: [(s1 - s0) / 2, zr - z0] }); }
  }
  data() { this.end(); return new Float32Array(this.v); }
}

export const place = (s, t, z, rot = 0, k = 1) => { const c = Math.cos(rot), n = Math.sin(rot); return { p: (q) => [s + (q[0] * c - q[1] * n) * k, t + (q[0] * n + q[1] * c) * k, z + q[2] * k], n: (q) => [q[0] * c - q[1] * n, q[0] * n + q[1] * c, q[2]] }; };

// ---- Sculpted figures: smooth-blended signed distance shapes → surface nets. ----
const cap = (a, b, r0, r1) => { const ab = sub(b, a), L = dot(ab, ab); return (p) => { const h = Math.max(0, Math.min(1, dot(sub(p, a), ab) / L)); const q = [p[0] - a[0] - ab[0] * h, p[1] - a[1] - ab[1] * h, p[2] - a[2] - ab[2] * h]; return len(q) - (r0 + (r1 - r0) * h); }; };
const ell = (c, r) => (p) => { const q = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]]; const k = len(q); return k < 1e-4 ? -Math.min(...r) : (k - 1) * Math.min(...r) * (0.5 + 0.5 * Math.max(...r) / Math.min(...r) / 1.6); };
export const S = {
  cap: (a, b, r0, r1, col, o = {}) => ({ d: cap(a, b, r0, r1 ?? r0), args: ['c', a, b, r0, r1 ?? r0], col, k: 0.03, mat: MAT.CLOTH, ...o }),
  ell: (c, r, col, o = {}) => ({ d: ell(c, r), args: ['e', c, r], col, k: 0.03, mat: MAT.CLOTH, ...o }),
};
// Optional disk cache for sculpted figures, installed by build.mjs.
export const sculptCache = { get: null, set: null };
export function sculpt(mesh, prims, lo, hi, h = 0.028, folds = 0.006) {
  const key = JSON.stringify([prims.map((p) => [p.args, p.col, p.k, p.mat, p.pri, p.fold]), lo, hi, h, folds]); let v = sculptCache.get?.(key);
  if (!v) { const tmp = new Mesh(); sculptRaw(tmp, prims, lo, hi, h, folds); v = new Float32Array(tmp.v); sculptCache.set?.(key, v); }
  const x = mesh.xf; for (let i = 0; i < v.length; i += STRIDE) { let p = [v[i], v[i + 1], v[i + 2]], n = [v[i + 3], v[i + 4], v[i + 5]]; if (x) { p = x.p(p); n = x.n(n); } mesh.v.push(p[0], p[1], p[2], n[0], n[1], n[2], v[i + 6], v[i + 7], v[i + 8], v[i + 9], v[i + 10], v[i + 11], mesh.obj, v[i + 13]); }
}
function sculptRaw(mesh, prims, lo, hi, h, folds) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1); const [nx, ny, nz] = n; const F = new Float32Array(nx * ny * nz); const I = (i, j, k) => i + nx * (j + ny * k);
  const field = (p) => { let d = 1e9; for (const s of prims) { let e = s.d(p); if (s.mat === MAT.CLOTH && folds) e += folds * Math.sin(p[2] * 9 + Math.atan2(p[1], p[0]) * 7 + p[0] * 21) * (s.fold ?? 1); const k = s.k; const g = Math.max(0, Math.min(1, 0.5 + (0.5 * (d - e)) / k)); d = d + (e - d) * g - k * g * (1 - g); } return d; };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[I(i, j, k)] = field([lo[0] + i * h, lo[1] + j * h, lo[2] + k * h]);
  const pick = (p) => { let b = null, bd = 1e9; for (const s of prims) { const e = s.d(p) - (s.pri || 0); if (e < bd) { bd = e; b = s; } } return b; };
  const V = new Map(); const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  const vert = (i, j, k) => { const id = I(i, j, k); if (V.has(id)) return V.get(id); const c = []; for (let q = 0; q < 8; q++) c.push(F[I(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]); let s = [0, 0, 0], m = 0;
    for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const f = c[a] / (c[a] - c[b]); for (let x = 0; x < 3; x++) { const pa = (a >> x) & 1, pb = (b >> x) & 1; s[x] += pa + (pb - pa) * f; } m++; }
    if (!m) { V.set(id, null); return null; } const p = [lo[0] + (i + s[0] / m) * h, lo[1] + (j + s[1] / m) * h, lo[2] + (k + s[2] / m) * h]; const e = h * 0.6; const g = norm([field([p[0] + e, p[1], p[2]]) - field([p[0] - e, p[1], p[2]]), field([p[0], p[1] + e, p[2]]) - field([p[0], p[1] - e, p[2]]), field([p[0], p[1], p[2] + e]) - field([p[0], p[1], p[2] - e])]); const o = { p, n: g, s: pick(p) }; V.set(id, o); return o; };
  const face = (a, b, c, d) => { if (!a || !b || !c || !d) return; const t = (x, y, z) => mesh.tri(x.p, y.p, z.p, x.s.mat, x.s.col, { na: x.n, nb: y.n, nc: z.n, ca: x.s.col, cb: y.s.col, cc: z.s.col, uva: [x.p[0], x.p[2]], uvb: [y.p[0], y.p[2]], uvc: [z.p[0], z.p[2]] }); t(a, b, c); t(a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[I(i, j, k)] < 0;
    if (a !== F[I(i + 1, j, k)] < 0) face(vert(i, j - 1, k - 1), vert(i, j, k - 1), vert(i, j, k), vert(i, j - 1, k));
    if (a !== F[I(i, j + 1, k)] < 0) face(vert(i - 1, j, k - 1), vert(i, j, k - 1), vert(i, j, k), vert(i - 1, j, k));
    if (a !== F[I(i, j, k + 1)] < 0) face(vert(i - 1, j - 1, k), vert(i, j - 1, k), vert(i, j, k), vert(i - 1, j, k)); }
}
