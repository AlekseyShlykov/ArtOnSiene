// Period figures, sculpted once and placed along the quay. Facing +s by default (x = forward, y = right, z = up).
import { S, sculpt, MAT, hex, place } from './mesh.js';
const skin = hex(0xe6b795), SK = { mat: MAT.SKIN, k: 0.012, pri: 0.004 };

const head = (z, hair, o = {}) => {
  const p = [S.ell([0.015, 0, z], [0.088, 0.074, 0.112], skin, SK), S.ell([0.1, 0, z - 0.012], [0.02, 0.013, 0.026], skin, SK), S.ell([0.045, 0, z - 0.075], [0.05, 0.048, 0.04], skin, SK), S.cap([0, 0, z - 0.2], [0.005, 0, z - 0.06], 0.05, 0.048, skin, SK), ...[-1, 1].flatMap((e) => [S.ell([0.084, e * 0.03, z + 0.014], [0.008, 0.012, 0.006], hex(0x6b4a3c), { mat: MAT.SKIN, k: 0.004, pri: 0.006 }), S.ell([0.084, e * 0.031, z + 0.032], [0.009, 0.017, 0.004], hex(0x8a6248), { mat: MAT.SKIN, k: 0.004, pri: 0.004 }), S.ell([0.06, e * 0.046, z - 0.03], [0.03, 0.022, 0.026], hex(0xd98d72), { mat: MAT.SKIN, k: 0.012, pri: 0.004 })]), S.ell([0.093, 0, z - 0.056], [0.012, 0.024, 0.009], hex(0xa8564a), { mat: MAT.SKIN, k: 0.004, pri: 0.01 }),
    S.ell([-0.028, 0, z + 0.025], [0.094, 0.085, 0.112], hair, { ...SK, mat: MAT.CLOTH, pri: 0, fold: 0.6 })];
  if (o.beard) p.push(S.ell([0.052, 0, z - 0.112], [0.05, 0.052, 0.05], o.beard, { k: 0.015, pri: 0.008 }), S.ell([0.1, 0, z - 0.043], [0.016, 0.036, 0.009], o.beard, { k: 0.008, pri: 0.008 }));
  if (o.bun) p.push(S.ell([-0.12, 0, z + 0.03], [0.055, 0.055, 0.06], hair, {}));
  return p;
};
export function man(mesh, s, t, rot, o = {}) {
  const c = { coat: hex(0x2c2f3d), trousers: hex(0x4a4a55), hat: hex(0x2c2a36), hair: hex(0x4a3526), waist: hex(0x6a6357), ...o.c }; const H = o.h || 1.0; const step = o.step || 0;
  const arm = o.arm || 'side'; const W = o.wide || 1; const coatLen = o.smock ? 0.72 : o.long ? 0.44 : 0.55;
  const p = [
    S.cap([0.02 + step * 0.22, -0.09, 0.06], [0, -0.085, 0.86], 0.065, 0.1, c.trousers), S.cap([-step * 0.24, 0.09, 0.06], [0, 0.085, 0.86], 0.065, 0.1, c.trousers),
    S.ell([0.07 + step * 0.22, -0.09, 0.045], [0.13, 0.05, 0.05], hex(0x241c19)), S.ell([0.05 - step * 0.24, 0.09, 0.045], [0.13, 0.05, 0.05], hex(0x241c19)),
    S.cap([-0.02, 0, coatLen], [0, 0, 1.08], 0.19 * W, 0.165 * W, c.coat, { k: 0.06 }), S.ell([0, 0, 1.25], [0.15 * W, 0.215 * W, 0.24], c.coat, { k: 0.07 }), S.ell([0.09, 0, 1.3], [0.075, 0.05, 0.14], o.smock ? c.waist : hex(0xe9e2d2), { k: 0.012, pri: 0.01 }),
    ...head(1.62, c.hair, { beard: o.beard }),
  ];
  const sh = 0.2 * W;
  const arms = { side: [[[0.03, 1, 1.1], [0.05, 1.05, 0.84]], [[-0.02, 1, 1.1], [0.02, 1.05, 0.84]]], hips: [[[-0.06, 1.75, 1.14], [0.08, 0.85, 0.98]], [[-0.06, 1.75, 1.14], [0.08, 0.85, 0.98]]], fold: [[[0.1, 1.2, 1.12], [0.23, -0.1, 1.16]], [[0.1, 1.2, 1.1], [0.24, 0.1, 1.12]]], point: [[[0.1, 1.2, 1.14], [0.26, 0.6, 1.02]], [[0.2, 1.35, 1.22], [0.5, 1.6, 1.18]]], pipe: [[[0.1, 1.3, 1.1], [0.2, 0.2, 1.42]], [[0.02, 1.1, 1.1], [0.06, 1.1, 0.86]]], back: [[[-0.12, 1.15, 1.12], [-0.2, 0.15, 0.95]], [[-0.12, 1.15, 1.12], [-0.2, 0.05, 0.93]]], book: [[[0.08, 1.15, 1.08], [0.29, 0.45, 1.16]], [[0.08, 1.15, 1.08], [0.29, 0.35, 1.18]]] }[arm];
  [-1, 1].forEach((sd, i) => { const [e, h] = arms[i].map((q) => [q[0], q[1] * sh * sd, q[2]]); p.push(S.cap([0, sd * sh, 1.4], e, 0.068, 0.056, c.coat, { k: 0.035 }), S.cap(e, h, 0.056, 0.044, c.coat, { k: 0.02 }), S.ell(h, [0.045, 0.036, 0.05], skin, { ...SK, pri: 0.02 })); });
  if (o.hat === 'top') p.push(S.cap([0, 0, 1.74], [-0.008, 0, 1.86], 0.088, 0.092, c.hat, { fold: 0 }), S.ell([0, 0, 1.715], [0.155, 0.13, 0.018], c.hat, { fold: 0 }));
  else if (o.hat === 'bowler') p.push(S.ell([0, 0, 1.74], [0.108, 0.095, 0.095], c.hat, { fold: 0 }), S.ell([0.005, 0, 1.712], [0.15, 0.125, 0.018], c.hat, { fold: 0 }));
  else if (o.hat === 'straw') p.push(S.cap([0, 0, 1.73], [0, 0, 1.79], 0.092, 0.088, hex(0xe3c987), { fold: 0 }), S.ell([0, 0, 1.722], [0.165, 0.15, 0.014], hex(0xe3c987), { fold: 0 }));
  else p.push(S.ell([-0.005, 0, 1.718], [0.112, 0.102, 0.055], c.hat, { fold: 0.3 }), S.ell([0.1, 0, 1.692], [0.06, 0.075, 0.012], c.hat, { fold: 0 }));
  if (o.scarf) p.push(S.ell([0.02, 0, 1.475], [0.09, 0.1, 0.045], o.scarf, { k: 0.01, pri: 0.015 }));
  if (o.apron) p.push(S.cap([0.1, 0, 0.55], [0.09, 0, 1.02], 0.13, 0.11, o.apron, { k: 0.02, pri: 0.01 }));
  if (arm === 'book') p.push(S.ell([0.33, 0, 1.19], [0.07, 0.11, 0.018], hex(0xe9dcc0), { fold: 0, k: 0.004, pri: 0.02 }));
  const pop = mesh.push(place(s, t, 0, rot, H)); sculpt(mesh, p, [-0.45, -0.52, -0.02], [0.62, 0.52, 2.04], o.res || 0.028); pop();
}
export function woman(mesh, s, t, rot, o = {}) { // 1880s bustle line; o.bustle=0 for other decades, o.crinoline for 1860, o.slim for the narrow skirts of 1914, o.brim for the wide hats of 1905
  const c = { dress: hex(0x4b5e8c), skirt: null, hat: hex(0x3a3040), hair: hex(0x5b3b24), trim: hex(0xe8dfd0), ...o.c }; const sk = c.skirt || c.dress; const B = o.bustle ?? 1; const R = o.crinoline ? (o.crinoline === 1 ? 0.62 : o.crinoline) : o.slim ? 0.2 : 0.33, brim = o.brim || 1; const arm = o.arm || 'front';
  const p = [S.cap([-0.05 * B, 0, 0.12], [0, 0, 1.0], R, 0.13, sk, { k: 0.05, fold: 2.2 }), S.ell([-0.21 * B, 0, 0.84], [0.17 * B + 0.02, 0.17, 0.2], sk, { k: 0.09, fold: 2.4 }), S.cap([-0.23 * B, 0, 0.72], [-0.36 * B, 0, 0.12], 0.13, 0.2, sk, { k: 0.1, fold: 2.4 }),
    S.cap([0, 0, 0.98], [0, 0, 1.12], 0.115, 0.12, c.dress, { k: 0.05 }), S.ell([0.01, 0, 1.26], [0.125, 0.165, 0.18], c.dress, { k: 0.05 }), S.ell([0.07, 0, 1.24], [0.09, 0.12, 0.08], c.dress, { k: 0.05 }), S.ell([0, 0, 1.43], [0.06, 0.065, 0.045], c.trim, { k: 0.01, pri: 0.01 }), ...head(1.56, c.hair, { bun: 1 })];
  const arms = { front: [[[0.02, 1.25, 1.12], [0.2, 0.2, 1.04]], [[0.02, 1.25, 1.12], [0.2, 0.2, 1.02]]], parasol: [[[0.02, 1.25, 1.12], [0.18, 0.3, 1.02]], [[0.08, 1.3, 1.16], [0.2, 0.9, 1.34]]], basket: [[[0, 1.25, 1.12], [0.14, 1.1, 0.98]], [[0, 1.25, 1.1], [0.05, 1.3, 0.86]]], reach: [[[0.1, 1.2, 1.18], [0.33, 0.7, 1.12]], [[0.02, 1.25, 1.12], [0.16, 0.4, 1.02]]] }[arm]; const sh = 0.165;
  [-1, 1].forEach((sd, i) => { const [e, h] = arms[i].map((q) => [q[0], q[1] * sh * sd, q[2]]); p.push(S.cap([0, sd * sh, 1.37], e, 0.052, 0.045, c.dress, { k: 0.03 }), S.cap(e, h, 0.044, 0.034, c.dress, { k: 0.02 }), S.ell(h, [0.036, 0.03, 0.04], o.gloves || skin, { ...SK, pri: 0.02 })); });
  if (o.shawl) p.push(S.ell([-0.03, 0, 1.24], [0.17, 0.235, 0.22], o.shawl, { k: 0.03, pri: 0.02 }));
  if (o.bonnet) p.push(S.ell([-0.04, 0, 1.6], [0.115, 0.108, 0.13], o.bonnet, { k: 0.02, pri: 0.01 }));
  else p.push(S.ell([-0.01, 0, 1.685], [0.12 * brim, 0.1 * brim, 0.05 / Math.sqrt(brim)], c.hat, { fold: 0 }), S.ell([-0.03, 0.02, 1.75], [0.08, 0.075, 0.07], c.hat, { fold: 1.5 }), S.ell([-0.06, 0.05, 1.79], [0.05, 0.04, 0.045], o.flower || c.trim, { fold: 2 }));
  if (o.apron) p.push(S.cap([0.13, 0, 0.3], [0.08, 0, 1.0], 0.2, 0.09, o.apron, { k: 0.02, pri: 0.02 }));
  if (arm === 'basket') p.push(S.ell([0.06, 0.24, 0.76], [0.15, 0.1, 0.08], hex(0xa9793f), { fold: 0, k: 0.01 }));
  if (arm === 'parasol') { p.push(S.cap([0.2, 0.15, 1.2], [0.05, 0.1, 2.0], 0.012, 0.012, hex(0x4a3426), { fold: 0, k: 0.002 })); }
  const w = R > 0.5 ? 0.78 : 0.62; const pop = mesh.push(place(s, t, 0, rot, o.h || 0.97)); sculpt(mesh, p, [-w - 0.02, -w, -0.02], [w, w, 2.0], o.res || 0.03);
  if (arm === 'parasol') { const col = o.parasol || hex(0xf0e4c4); const N = 10, r = 0.56, top = [0.05, 0.1, 2.12]; for (let i = 0; i < N; i++) { const a = (i / N) * 6.283, b = ((i + 1) / N) * 6.283; const P = (g, k, dz) => [top[0] + Math.cos(g) * r * k, top[1] + Math.sin(g) * r * k, top[2] - dz]; mesh.tri(top, P(a, 0.6, 0.08), P(b, 0.6, 0.08), MAT.CLOTH, col, { face: [0, 0, 1] }); mesh.quad(P(a, 0.6, 0.08), P(b, 0.6, 0.08), P(b, 1, 0.26), P(a, 1, 0.26), MAT.CLOTH, i % 2 ? col : col.map((x) => x * 0.94), { face: [Math.cos(a), Math.sin(a), 0.8] }); } }
  pop();
}
export function child(mesh, s, t, rot, o = {}) { woman(mesh, s, t, rot, { bustle: 0.35, h: 0.66, c: { dress: hex(0xdfe3ea), hat: hex(0xe6cd8e), hair: hex(0xb27a3c), ...o.c }, ...o }); }
export function dog(mesh, s, t, rot, col = hex(0x4a3526)) {
  const o = { fold: 1.2 }; const p = [S.cap([-0.2, 0, 0.32], [0.18, 0, 0.35], 0.09, 0.105, col, o), S.cap([0.18, 0, 0.38], [0.3, 0, 0.5], 0.07, 0.06, col, o), S.ell([0.34, 0, 0.52], [0.085, 0.06, 0.062], col, o), S.ell([0.42, 0, 0.5], [0.055, 0.03, 0.03], col, o), S.cap([-0.27, 0, 0.36], [-0.4, 0, 0.5], 0.03, 0.018, col, o)];
  for (const [x, y] of [[-0.2, -0.06], [-0.18, 0.06], [0.17, -0.06], [0.2, 0.06]]) p.push(S.cap([x, y, 0.02], [x, y, 0.3], 0.024, 0.04, col, o));
  const pop = mesh.push(place(s, t, 0, rot, 1)); sculpt(mesh, p, [-0.48, -0.2, -0.02], [0.52, 0.2, 0.64], 0.022, 0.003); pop();
}
export function horse(mesh, s, t, rot, col = hex(0x5a3a28)) {
  const o = { fold: 0.8, k: 0.08 }; const dk = col.map((x) => x * 0.45); const p = [S.ell([-0.45, 0, 1.2], [0.42, 0.29, 0.34], col, o), S.ell([0.4, 0, 1.18], [0.42, 0.27, 0.34], col, o), S.cap([-0.4, 0, 1.18], [0.4, 0, 1.16], 0.28, 0.28, col, o), S.cap([0.68, 0, 1.35], [1.08, 0, 1.85], 0.2, 0.12, col, o), S.cap([1.08, 0, 1.92], [1.42, 0, 1.68], 0.115, 0.07, col, o), S.cap([0.7, 0, 1.62], [1.04, 0, 2.0], 0.07, 0.06, dk, { ...o, k: 0.02 }), S.cap([-0.84, 0, 1.3], [-0.98, 0, 0.6], 0.06, 0.085, dk, { ...o, k: 0.03 })];
  for (const [x, y, f] of [[-0.55, -0.15, 0.22], [-0.6, 0.15, -0.18], [0.55, -0.14, -0.2], [0.6, 0.14, 0.24]]) p.push(S.cap([x, y, 1.0], [x + f * 0.5, y, 0.55], 0.12, 0.06, col, o), S.cap([x + f * 0.5, y, 0.55], [x + f * 0.6 - 0.08, y, 0.06], 0.05, 0.055, dk, { ...o, k: 0.03 }));
  const pop = mesh.push(place(s, t, 0, rot, 1)); sculpt(mesh, p, [-1.12, -0.42, -0.02], [1.6, 0.42, 2.12], 0.05, 0.004); pop();
}
