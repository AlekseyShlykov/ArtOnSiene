/** Procedural sound: everything is synthesised here, so there are no recordings and nothing to license. */
type Ctx = AudioContext;
const noise = (c: Ctx, seconds: number, brown: boolean) => { const b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w; } const n = Math.floor(c.sampleRate * 0.25); for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i]! * k + d[d.length - n + i]! * (1 - k); } return { buffer: b, loopEnd: seconds - 0.25 }; };
export class Soundscape {
  private c: Ctx | null = null; private master!: GainNode; private street!: GainNode; private white!: AudioBuffer; private timers = new Set<number>(); private volume = 0.6; private on = true; private hidden = false; private year = 1886;
  /** Must be called from a click or key press. Browsers block sound before that, and so do we. */
  unlock() { if (this.c || typeof AudioContext === 'undefined') { void this.c?.resume().catch(() => undefined); return; } try { this.build(new AudioContext()); } catch { this.c = null; } }
  set(on: boolean, volume: number) { this.on = on; this.volume = volume; this.level(); }
  setHidden(h: boolean) { this.hidden = h; this.level(); if (this.c) void (h ? this.c.suspend() : this.c.resume()).catch(() => undefined); }
  /** The traffic follows the year: carriages grow rarer, and in 1914 a tram may pass. */
  setYear(year: number) { this.year = year; }
  /** The street is a little louder beside a stall than between two of them. */
  near(k: number) { if (this.c) this.street.gain.setTargetAtTime(0.25 + 0.75 * k, this.c.currentTime, 0.9); }
  walk(footfallsMs: readonly number[]) { this.near(0.3); footfallsMs.forEach((ms, i) => this.later(ms, () => this.step(i))); }
  private level() { if (this.c) this.master.gain.setTargetAtTime(this.on && !this.hidden ? this.volume * 0.9 : 0, this.c.currentTime, 0.4); }
  private later(ms: number, f: () => void) { const t = window.setTimeout(() => { this.timers.delete(t); if (this.c?.state === 'running') f(); }, ms); this.timers.add(t); }
  private build(c: Ctx) {
    this.c = c; this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(c.destination); this.street = c.createGain(); this.street.gain.value = 0.5; this.street.connect(this.master);
    const w = noise(c, 5, false), b = noise(c, 7, true); this.white = w.buffer;
    const loop = (n: { buffer: AudioBuffer; loopEnd: number }, rate: number) => { const s = c.createBufferSource(); s.buffer = n.buffer; s.loop = true; s.loopEnd = n.loopEnd; s.playbackRate.value = rate; s.start(); return s; };
    const band = (src: AudioNode, type: BiquadFilterType, f: number, q: number, g: number, out: AudioNode) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; const v = c.createGain(); v.gain.value = g; src.connect(x).connect(v).connect(out); return { x, v }; };
    const sway = (p: AudioParam, hz: number, depth: number) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g).connect(p); o.start(); };
    band(loop(b, 1), 'lowpass', 420, 0.3, 0.5, this.master); const lap = band(loop(w, 0.7), 'bandpass', 720, 0.8, 0.03, this.master); sway(lap.v.gain, 0.23, 0.018); sway(lap.x.frequency, 0.11, 180);
    const air = band(loop(w, 0.5), 'bandpass', 380, 0.5, 0.03, this.master); sway(air.v.gain, 0.07, 0.02);
    for (const [f, hz] of [[310, 2.9], [520, 3.7], [880, 4.3]] as const) { const v = band(loop(w, 0.83 + f / 4000), 'bandpass', f, 6, 0.028, this.street); sway(v.v.gain, hz, 0.018); sway(v.x.frequency, hz / 9, f * 0.12); } // a murmur of voices with no words
    this.level(); this.birds(); this.hooves();
  }
  private tone(f0: number, f1: number, at: number, d: number, g: number, pan: number) { const c = this.c!; const o = c.createOscillator(), v = c.createGain(), p = c.createStereoPanner(); p.pan.value = pan; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + d); v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(g, at + d * 0.25); v.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(v).connect(p).connect(this.master); o.start(at); o.stop(at + d + 0.02); }
  private burst(f: number, q: number, d: number, g: number, pan: number, at: number, out: AudioNode) { const c = this.c!; const s = c.createBufferSource(), x = c.createBiquadFilter(), v = c.createGain(), p = c.createStereoPanner(); s.buffer = this.white; x.type = 'bandpass'; x.frequency.value = f; x.Q.value = q; p.pan.value = pan; v.gain.setValueAtTime(g, at); v.gain.exponentialRampToValueAtTime(0.0001, at + d); s.connect(x).connect(v).connect(p).connect(out); s.start(at, Math.random() * 4); s.stop(at + d + 0.02); }
  private step(i: number) { const t = this.c!.currentTime, side = i % 2 ? 0.12 : -0.12; this.burst(170, 1.2, 0.09, 0.5, side, t, this.master); this.burst(1500, 0.7, 0.05, 0.07, side, t + 0.015, this.master); }
  private birds() { this.later(2500 + Math.random() * 7000, () => { const t = this.c!.currentTime, pan = Math.random() * 1.6 - 0.8, f = 2600 + Math.random() * 1500; const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) this.tone(f * (1 + Math.random() * 0.12), f * (0.8 + Math.random() * 0.35), t + i * (0.11 + Math.random() * 0.05), 0.08, 0.018, pan); }); this.again('birds', 5000 + Math.random() * 6000); }
  private hooves() { this.later(9000 + Math.random() * 16000, () => { if (this.year >= 1914 && Math.random() < 0.6) { this.tram(); return; } const t = this.c!.currentTime, dir = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 22; i++) { const k = i / 21; this.burst(900 + (i % 2) * 240, 5, 0.045, 0.1 * Math.sin(Math.PI * k) + 0.004, dir * (k * 1.6 - 0.8), t + i * 0.27 + (i % 2) * 0.05, this.street); } }); this.again('hooves', (this.year >= 1905 ? 34000 : 24000) + Math.random() * 18000); }
  private tram() { const c = this.c!, t = c.currentTime, dir = Math.random() < 0.5 ? 1 : -1; const s = c.createBufferSource(), x = c.createBiquadFilter(), v = c.createGain(), p = c.createStereoPanner(); s.buffer = this.white; s.loop = true; x.type = 'lowpass'; x.frequency.value = 260; p.pan.setValueAtTime(-0.8 * dir, t); p.pan.linearRampToValueAtTime(0.8 * dir, t + 8); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(0.2, t + 4); v.gain.linearRampToValueAtTime(0.0001, t + 8); s.connect(x).connect(v).connect(p).connect(this.street); s.start(t); s.stop(t + 8.1); for (const d of [2.2, 2.75]) for (const [f, g] of [[1180, 0.03], [2790, 0.012]] as const) this.tone(f, f * 0.995, t + d, 0.9, g, -0.3 * dir); }
  private again(k: 'birds' | 'hooves', ms: number) { const t = window.setTimeout(() => { this.timers.delete(t); if (this.c) this[k](); }, ms); this.timers.add(t); }
}
export const soundscape = new Soundscape();
