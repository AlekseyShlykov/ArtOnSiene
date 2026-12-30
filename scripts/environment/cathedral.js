// Notre-Dame from the south, built on surveyed positions (OpenStreetMap building parts, ODbL) in the route frame.
// Heights: towers 69 m, spire 96 m, ridge 45 m, clerestory wall 33 m.
import { MAT, hex, norm } from './mesh.js';
const ST = hex(0xd9c9a8), ST2 = hex(0xcdbb99), DK = hex(0x3a3a48), LEAD = hex(0x8d99ab), LEAD2 = hex(0x748094);

// pointed-arch window lying on a wall. axis: unit plan vector along the wall; out: outward plan normal
function lancet(m, c, axis, out, z0, w, h, o = {}) {
  const e = o.e ?? 0.12; const P = (u, z) => [c[0] + axis[0] * u + out[0] * e, c[1] + axis[1] * u + out[1] * e, z]; const zs = z0 + h * 0.66; const f = { face: [...out, 0], seed: o.seed || 0 }; const hw = w / 2;
  m.quad(P(-hw, z0), P(hw, z0), P(hw, zs), P(-hw, zs), MAT.GLASS, o.col || DK, f);
  const N = 5; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; const x = (k) => hw * Math.sqrt(1 - k * k * 0.98) , y = (k) => zs + (z0 + h - zs) * k; m.quad(P(-x(a), y(a)), P(x(a), y(a)), P(x(b), y(b)), P(-x(b), y(b)), MAT.GLASS, o.col || DK, f); }
  if (o.mull !== 0) { const n = o.mull || 1; for (let i = 1; i <= n; i++) { const u = -hw + (w * i) / (n + 1); m.quad([...P(u - 0.13, 0).slice(0, 2), z0].map((v, k) => v + (k < 2 ? out[k] * 0.08 : 0)), [...P(u + 0.13, 0).slice(0, 2), z0].map((v, k) => v + (k < 2 ? out[k] * 0.08 : 0)), [...P(u + 0.13, 0).slice(0, 2), z0 + h * 0.8].map((v, k) => v + (k < 2 ? out[k] * 0.08 : 0)), [...P(u - 0.13, 0).slice(0, 2), z0 + h * 0.8].map((v, k) => v + (k < 2 ? out[k] * 0.08 : 0)), MAT.STONE, ST2, f); } }
}
function disc(m, c, axis, out, z, r, mat, col, e = 0.15, N = 24, r0 = 0) { const P = (a, q) => [c[0] + axis[0] * Math.cos(a) * q + out[0] * e, c[1] + axis[1] * Math.cos(a) * q + out[1] * e, z + Math.sin(a) * q]; for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, b = ((i + 1) / N) * 6.2832; if (r0) m.quad(P(a, r0), P(b, r0), P(b, r), P(a, r), mat, col, { face: [...out, 0] }); else m.tri(P(0, 0), P(a, r), P(b, r), mat, col, { face: [...out, 0] }); } }
function rose(m, c, axis, out, z, r) { disc(m, c, axis, out, z, r, MAT.GLASS, DK, 0.15); disc(m, c, axis, out, z, r * 1.12, MAT.STONE, ST, 0.3, 24, r * 0.97); disc(m, c, axis, out, z, r * 0.24, MAT.STONE, ST2, 0.32, 12, r * 0.14); disc(m, c, axis, out, z, r * 0.6, MAT.STONE, ST2, 0.32, 24, r * 0.54);
  const N = 16; for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832; const d = [Math.cos(a), Math.sin(a)], q = [-Math.sin(a) * 0.12, Math.cos(a) * 0.12]; const P = (k, s) => [c[0] + axis[0] * (d[0] * k + q[0] * s) + out[0] * 0.33, c[1] + axis[1] * (d[0] * k + q[0] * s) + out[1] * 0.33, z + d[1] * k + q[1] * s]; m.quad(P(r * 0.2, -1), P(r * 0.98, -1), P(r * 0.98, 1), P(r * 0.2, 1), MAT.STONE, ST2, { face: [...out, 0] }); } }
const sq = (s, t, r) => [[s - r, t - r], [s + r, t - r], [s + r, t + r], [s - r, t + r]];
const oct = (s, t, r, k = 8) => Array.from({ length: k }, (_, i) => { const a = ((i + 0.5) / k) * 6.2832; return [s + Math.cos(a) * r, t + Math.sin(a) * r]; });
function pinnacle(m, s, t, r, z0, z1, zt) { m.prism(sq(s, t, r), z0, z1, MAT.STONE, ST, { noTop: true }); m.cone(sq(s, t, r * 1.2), z1, [s, t, zt], MAT.STONE, ST2); }
// flying buttress: sloped arch slab from pier top to clerestory wall
function flyer(m, a, za, b, zb, w = 0.5, dip = 3.2) { const N = 6; const d = norm([b[0] - a[0], b[1] - a[1], 0]); const n = [-d[1] * w, d[0] * w]; const top = (k) => za + (zb - za) * k, bot = (k) => top(k) - 0.9 - dip * (1 - k) * (1 - k) - 0.2; const P = (k, z, g) => [a[0] + (b[0] - a[0]) * k + n[0] * g, a[1] + (b[1] - a[1]) * k + n[1] * g, z];
  for (let i = 0; i < N; i++) { const k = i / N, q = (i + 1) / N; for (const g of [-1, 1]) m.quad(P(k, bot(k), g), P(q, bot(q), g), P(q, top(q), g), P(k, top(k), g), MAT.STONE, ST, { face: [n[0] * g, n[1] * g, 0] }); m.quad(P(k, top(k), -1), P(q, top(q), -1), P(q, top(q), 1), P(k, top(k), 1), MAT.STONE, ST, { face: [0, 0, 1] }); } }

export function cathedral(m, era) {
  const small = { L: 12, W: 4, cov: 3.2, dirs: [['v', 0.8], ['h', 0.2]], jit: 0.14, small: 1, brk: 0.3, val: 0.45 };
  const S = [1, 0], O = [0, -1]; // south faces
  m.group('nd-body', small);
  const body = (s0, s1, t0, t1, z) => m.box(s0, s1, t0, t1, 0, z, MAT.STONE, ST, { topMat: MAT.LEAD, topCol: LEAD2 });
  body(152, 246, 113, 139, 33); body(182, 246, 100.5, 114, 12.5); body(200, 246, 106, 114, 20.5); body(150, 186, 104.5, 114, 11.5); body(150, 186, 109, 114, 20);
  body(204, 246, 139, 146, 13);
  // apse: radiating volumes
  const ap = [153, 131]; const arc = (r, a0, a1, N) => Array.from({ length: N + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / N; return [ap[0] + Math.cos(a) * r, ap[1] + Math.sin(a) * r]; });
  const A0 = 1.45, A1 = 4.84; m.prism(arc(13, A0, A1, 10), 0, 33, MAT.STONE, ST, { noTop: true }); m.prism(arc(18.5, A0, A1, 11), 0, 20, MAT.STONE, ST, { topMat: MAT.LEAD, topCol: LEAD2 }); m.prism(arc(24.5, A0, A1, 14), 0, 11, MAT.STONE, ST, { topMat: MAT.LEAD, topCol: LEAD2 });
  // cornices / balustrades
  for (const [s0, s1, t, z] of [[152, 246, 112.6, 33], [200, 246, 105.6, 20.5], [204, 246, 100.1, 12.5], [150, 184, 104.1, 11.5], [152, 184, 108.6, 20]]) { m.box(s0, s1, t, t + 0.6, z, z + 0.35, MAT.STONE, ST); m.box(s0, s1, t + 0.1, t + 0.35, z + 0.9, z + 1.1, MAT.STONE, ST); for (let s = s0; s < s1; s += 1.1) m.box(s, s + 0.22, t + 0.1, t + 0.35, z + 0.3, z + 0.95, MAT.STONE, ST); }
  // transept
  m.box(184.4, 203.6, 102.4, 126, 0, 33, MAT.STONE, ST, { skip: 'z+' });
  m.tri([184.4, 102.4, 33], [203.6, 102.4, 33], [194, 102.4, 45.5], MAT.STONE, ST, { face: [0, -1, 0], uvb: [19, 0], uvc: [9.6, 12] });
  for (const s of [183.8, 204.2]) { m.box(s - 1.7, s + 1.7, 101.2, 105, 0, 33, MAT.STONE, ST); pinnacle(m, s, 103, 1.35, 33, 37, 43.5); pinnacle(m, s, 101.4, 0.6, 26, 29, 33); }
  m.group('nd-detail', { L: 8, W: 3, cov: 3.4, dirs: [['v', 0.65], ['h', 0.35]], jit: 0.18, small: 1, brk: 0.25, val: 0.45 });
  rose(m, [194, 102.4], S, O, 22.6, 6.6); rose(m, [194, 102.4], S, O, 38.6, 1.9);
  for (let i = -4; i <= 4; i++) lancet(m, [194 + i * 1.62, 102.4], S, O, 10.4, 1.05, 5, { mull: 0 });
  lancet(m, [194, 102.4], S, O, 0.4, 5, 8.6, { mull: 1, col: hex(0x4b3a30) }); for (const k of [-6.4, 6.4]) lancet(m, [194 + k, 102.4], S, O, 0.6, 2, 6.2, { mull: 0, col: hex(0x5a4a3c) });
  for (const [a, b, z] of [[184.4, 203.6, 9.7], [184.4, 203.6, 15.8], [184.4, 203.6, 30.4], [184.4, 203.6, 33.4]]) m.box(a, b, 101.9, 102.4, z, z + 0.45, MAT.STONE, ST);
  for (let i = 0; i < 12; i++) { const k = i / 12; for (const g of [-1, 1]) m.box(194 + g * (9.6 * (1 - k)) - 0.3, 194 + g * (9.6 * (1 - k)) + 0.3, 102, 102.6, 33 + 12.5 * k, 34.2 + 12.5 * k, MAT.STONE, ST); }
  // windows between buttresses
  const nb = [206, 211.6, 217.2, 222.8, 228.6, 234.4, 240.2], cb = [154.8, 159.4, 165, 170.4, 176, 181.6];
  for (let i = 0; i < nb.length; i++) { const s = nb[i] + 2.8; if (s < 243) { lancet(m, [s, 100.5], S, O, 2.6, 3.5, 8.6, { mull: 3 }); lancet(m, [s, 113], S, O, 22, 3, 9.6, { mull: 1 }); lancet(m, [s, 106], S, O, 14, 2.4, 5, { mull: 1 }); m.tri([s - 2.3, 100.2, 11.6], [s + 2.3, 100.2, 11.6], [s, 100.2, 15.2], MAT.STONE, ST, { face: [0, -1, 0] }); } }
  for (let i = 0; i < cb.length - 1; i++) { const s = (cb[i] + cb[i + 1]) / 2; lancet(m, [s, 104.5], S, O, 2.4, 3, 7.8, { mull: 3 }); lancet(m, [s, 113], S, O, 21.5, 2.9, 10, { mull: 1 }); lancet(m, [s, 109], S, O, 13, 2.4, 5.6, { mull: 1 }); m.tri([s - 2.1, 104.2, 10.6], [s + 2.1, 104.2, 10.6], [s, 104.2, 14.6], MAT.STONE, ST, { face: [0, -1, 0] }); }
  const rad = (a, r) => [ap[0] + Math.cos(a) * r, ap[1] + Math.sin(a) * r];
  for (let i = 0; i < 9; i++) { const a = A1 - 0.2 - i * 0.37; const o = [Math.cos(a), Math.sin(a)], ax = [-o[1], o[0]]; lancet(m, rad(a, 24.2), ax, o, 2.4, 2.9, 7.4, { mull: 2, e: 0.35 }); lancet(m, rad(a, 12.8), ax, o, 21, 2.3, 10, { mull: 1, e: 0.3 }); lancet(m, rad(a, 18.2), ax, o, 12.6, 2.2, 5.6, { mull: 1, e: 0.35 }); }
  // buttresses with flyers
  m.group('nd-buttress', small);
  for (const s of nb) { m.box(s - 0.75, s + 0.75, 97.6, 104, 0, 21, MAT.STONE, ST); m.gable(s - 0.8, s + 0.8, 97.4, 104.2, 21, 23, 's', MAT.STONE, ST); pinnacle(m, s, 99, 0.65, 21, 24, 28); flyer(m, [s, 104], 22.5, [s, 113], 30.5); flyer(m, [s, 100.5], 13, [s, 106], 18, 0.45, 2); }
  for (const s of cb) { m.box(s - 0.7, s + 0.7, 102.6, 108, 0, 23, MAT.STONE, ST); pinnacle(m, s, 104.4, 0.85, 23, 26.5, 32.5); flyer(m, [s, 105], 21, [s, 113], 30.8, 0.45, 3.8); }
  for (let i = 0; i < 9; i++) { const a = A1 - 0.02 - i * 0.37; const p = rad(a, 24.8), q = rad(a, 21), w = rad(a, 13); const n = [-Math.sin(a) * 0.7, Math.cos(a) * 0.7]; m.prism([[p[0] - n[0], p[1] - n[1]], [p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]]], 0, 22, MAT.STONE, ST); pinnacle(m, ...rad(a, 23), 0.85, 22, 26, 32); flyer(m, q, 20.5, w, 30.8, 0.45, 3.8); }
  // roofs
  m.group('nd-roof', { L: 17, W: 5.5, cov: 3, dirs: [['v', 1]], jit: 0.14, small: 1, brk: 0.4, val: 0.5 });
  m.gable(152, 246, 113, 139, 33, 45, 's', MAT.LEAD, LEAD); m.gable(184.6, 203.4, 102.6, 139, 33, 45, 't', MAT.LEAD, LEAD); m.cone(arc(13.2, A0, A1, 10), 33, [153, 126, 45], MAT.LEAD, LEAD); m.box(150, 246, 125.7, 126.3, 44.9, 45.7, MAT.LEAD, LEAD2);
  // west towers
  m.group('nd-tower', small);
  for (const [s0, s1, t0, t1] of [[243.4, 262.4, 97, 115.5], [246.4, 264.8, 125.5, 144]]) {
    m.box(s0, s1, t0, t1, 0, 68, MAT.STONE, ST, { topMat: MAT.LEAD, topCol: LEAD2 });
    for (const [s, t] of [[s0, t0], [s1, t0], [s0, t1], [s1, t1]]) { m.box(s - 1.5, s + 1.5, t - 1.5, t + 1.5, 0, 66, MAT.STONE, ST2); m.box(s - 1.9, s + 1.9, t - 1.9, t + 1.9, 44, 45, MAT.STONE, ST); m.box(s - 1.7, s + 1.7, t - 1.7, t + 1.7, 66, 69.3, MAT.STONE, ST); }
    for (const z of [12.5, 20.5, 32.6, 43.8, 65.8, 68.4]) m.box(s0 - 1.0, s1 + 1.0, t0 - 1.0, t1 + 1.0, z, z + 0.7, MAT.STONE, ST);
    const cs = (s0 + s1) / 2, ct = (t0 + t1) / 2; for (const k of [-3.9, 3.9]) { lancet(m, [cs + k, t0], S, O, 46.5, 4.4, 18, { mull: 0, e: 0.2, seed: 3, col: hex(0x3d4150) }); lancet(m, [s0, ct + k], [0, 1], [-1, 0], 46.5, 4.4, 18, { mull: 0, e: 0.2, seed: 3, col: hex(0x3d4150) }); lancet(m, [cs + k * 0.6, t0], S, O, 34.5, 1.8, 7, { mull: 0, e: 0.2 }); lancet(m, [cs + k * 0.6, t0], S, O, 22, 1.8, 8, { mull: 0, e: 0.2 }); }
    m.box(cs - 0.5, cs + 0.5, t0 - 0.5, t0 + 0.3, 45, 65, MAT.STONE, ST); m.box(s0 - 0.5, s0 + 0.3, ct - 0.5, ct + 0.5, 45, 65, MAT.STONE, ST);
    m.box(s1 - 4, s1 - 1.4, t0 + 1.4, t0 + 4, 68, 73, MAT.STONE, ST2);
  }
  m.box(262, 264, 100, 141, 0, 45, MAT.STONE, ST2); m.box(243, 266, 114, 127, 44, 46.4, MAT.STONE, ST2);
  // Viollet-le-Duc's spire (completed 1859)
  if (era.spire !== false) {
    m.group('nd-spire', { L: 9, W: 3, cov: 3.4, dirs: [['v', 0.85], ['h', 0.15]], jit: 0.1, small: 1, brk: 0.3, val: 0.45 }); const c = [194, 126];
    m.prism(oct(...c, 3.4), 43, 50, MAT.LEAD, LEAD); for (const [z, r] of [[50, 3.9], [56.5, 3.7], [63, 3.2]]) m.prism(oct(...c, r), z, z + 0.6, MAT.LEAD, LEAD2);
    for (const [z0, z1, r] of [[50.6, 56.5, 2.9], [57.1, 63, 2.6]]) { m.prism(oct(...c, r * 0.55), z0, z1, MAT.GLASS, hex(0x525868), { noTop: true }); for (const p of oct(...c, r)) { m.prism(sq(...p, 0.28), z0, z1, MAT.LEAD, LEAD, { noTop: true }); m.cone(sq(...p, 0.42), z1, [...p, z1 + 3.6], MAT.LEAD, LEAD2); } }
    m.cone(oct(...c, 2.7), 63.4, [...c, 93], MAT.LEAD, LEAD); m.prism(sq(...c, 0.14), 92, 96, MAT.IRON, hex(0x4a4a50)); m.box(193.1, 194.9, 125.9, 126.1, 94, 94.4, MAT.IRON, hex(0x4a4a50));
    for (let i = 0; i < 9; i++) for (const p of oct(...c, 2.6 * (1 - i / 10), 4)) m.ball([p[0], p[1], 65 + i * 2.7], 0.3, MAT.LEAD, LEAD2, { a: 4, b: 3 });
    const cu = hex(0x7ea08c); for (let i = 0; i < 4; i++) for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.ball([194 + x * (4.4 + i * 1.7), 126 + y * (4.4 + i * 1.7), 44.6 - i * 2.4], [0.5, 0.5, 1.6], MAT.LEAD, cu, { a: 5, b: 4 });
  }
  // Sacristy and presbytery (Viollet-le-Duc and Lassus, 1845-50)
  m.group('nd-sacristy', small); m.box(150, 176, 85, 95, 0, 10, MAT.STONE, ST2, { skip: 'z+' }); m.gable(149.6, 176.4, 84.6, 95.4, 10, 17, 's', MAT.LEAD, LEAD2, { endMat: MAT.STONE, endCol: ST2 }); m.box(158, 164, 94, 105, 0, 8, MAT.STONE, ST2);
  for (let s = 152.2; s < 175; s += 4.4) { lancet(m, [s, 85], S, O, 2.2, 2.2, 6.2, { mull: 1 }); m.box(s + 1.85, s + 2.55, 84, 85, 0, 8.6, MAT.STONE, ST2); }
}
