// The walk. One route for every chapter: overture → merchant 1 → … → merchant 5.
const lerp = (a, b, k) => a + (b - a) * k; const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const FRAMING = { wide: { W: 1920, H: 1080 }, tall: { W: 900, H: 1600, hfov: 62, horizon: 0.4, turn: 0.75, px: 0.86 } };
// Phones turn less toward the stall than wide screens do, so that the next merchant stays in view on the left and the spire on the right.
export function frameFor(cam, framing) { const f = FRAMING[framing]; return framing === 'tall' ? { ...cam, hfov: f.hfov, horizon: f.horizon, yaw: 25 + (cam.yaw - 25) * f.turn, t: cam.t - 0.15, px: f.px } : cam; }
export const stopCam = (route, i) => (i === 0 ? route.overture : route.merchants[i - 1].camera);
// i = segment (0: overture→M1), k = 0..1
export function walkCam(route, i, k) {
  const a = stopCam(route, i), b = stopCam(route, i + 1), w = route.walk; const e = lerp(ss(0, 1, k), k * k * k * (k * (k * 6 - 15) + 10), 0.35); const bump = ss(0, 0.34, k) * (1 - ss(0.6, 1, k)); const s = lerp(a.s, b.s, e); const yaw = lerp(a.yaw, b.yaw, e);
  const step = ((s - a.s) / w.strideMetres) * Math.PI; const g = Math.min(1, bump * 1.4);
  return { s, t: lerp(a.t, b.t, e) + (w.midT - 7.5) * bump, z: lerp(a.z, b.z, e) - w.bobMetres * g * (0.5 - 0.5 * Math.cos(step * 2)), yaw: yaw + (w.midYaw - yaw) * bump, hfov: lerp(a.hfov, b.hfov, e), horizon: lerp(a.horizon, b.horizon, e) };
}
export const walkFrames = (route, i, framing) => { const n = Math.round((route.walk.durationMs / 1000) * route.walk.fps); const D = route.walk.durationMs / 1000; return Array.from({ length: n + 1 }, (_, f) => { const k = f / n; return { cam: frameFor(walkCam(route, i, k), framing), phase: k % 1, walk: (i + k) * D }; }); };
export const idleFrames = (route, i, framing, n = 48) => Array.from({ length: n }, (_, f) => ({ cam: frameFor(stopCam(route, i), framing), phase: f / n, walk: i * (route.walk.durationMs / 1000) }));
