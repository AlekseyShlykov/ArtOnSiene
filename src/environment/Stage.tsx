import { useCallback, useEffect, useRef, useState } from 'react';
import type { Environment } from '../game/types';
import { usePageHidden, useViewport } from '../hooks';
import { coverRect } from '../utils/layout';
import { asset } from '../utils/asset';

export const FOCUS_Y = { wide: 0.62, tall: 0.72 } as const;
export interface StageProps {
  env: Environment; stop: number; walking: boolean; reduced: boolean; paused: boolean; /** Pixels to tilt the view: the picture slides up, as when looking down at a stall. */ tilt: number;
  onWalkStart(footfallsMs: readonly number[]): void; onArrive(ms: number): void;
  here?: { label: string; onClick(): void } | null;
}
/**
 * The walk. Films and stills are flat pictures painted from one route, so the last frame of a walk is the first frame of the next pause.
 * Layers from back to front: still picture, the walk just finished, the idle loop, the walk in progress.
 */
export function Stage({ env, stop, walking, reduced, paused, tilt, onWalkStart, onArrive, here }: StageProps) {
  const vp = useViewport(); const wanted = vp.w / vp.h < 0.95 ? 'tall' : 'wide'; const [name, setName] = useState<'wide' | 'tall'>(wanted);
  useEffect(() => { if (!walking) setName(wanted); }, [wanted, walking]); // never change the picture in the middle of a step
  const f = env.framings[name]; const hidden = usePageHidden();
  const [walkOn, setWalkOn] = useState(false); const [held, setHeld] = useState<string | null>(null); const [idleOn, setIdleOn] = useState<string | null>(null); const [slow, setSlow] = useState<null | 'mid' | 'next'>(null);
  const vids = useRef(new Map<string, HTMLVideoElement>()); const cb = useRef({ onWalkStart, onArrive }); cb.current = { onWalkStart, onArrive }; const hiddenRef = useRef(hidden); hiddenRef.current = hidden;
  const ref = useCallback((el: HTMLVideoElement | null) => { if (!el) return; el.muted = true; const k = el.dataset.key!; vids.current.set(k, el); return () => void vids.current.delete(k); }, []);
  const at = f.stops[stop]!;

  useEffect(() => { // the idle loop breathes only while it can be seen
    const v = vids.current.get(`${name}-idle${stop}`); if (!v || reduced) return; if (walking || paused || hidden) { v.pause(); return; }
    let live = true; v.play().then(() => { if (live) setIdleOn(`${name}-${stop}`); }).catch(() => undefined); return () => { live = false; };
  }, [name, stop, walking, paused, hidden, reduced]);
  useEffect(() => { if (idleOn !== `${name}-${stop}` || !held) return; const t = setTimeout(() => setHeld(null), 700); return () => clearTimeout(t); }, [idleOn, held, name, stop]);

  useEffect(() => {
    if (!walking) return; const film = vids.current.get(`${name}-walk${stop}`); const timers: number[] = []; const t0 = performance.now(); let over = false; const steps = env.footfallsMs[stop] ?? [];
    const finish = () => { if (over) return; over = true; setWalkOn(false); setSlow(null); cb.current.onArrive(Math.round(performance.now() - t0)); };
    const still = () => { setWalkOn(false); setSlow('mid'); cb.current.onWalkStart([250, 800, 1350]); timers.push(window.setTimeout(() => setSlow('next'), 1000), window.setTimeout(finish, 1800)); };
    if (reduced || !film) { still(); return () => { over = true; timers.forEach(clearTimeout); }; }
    let started = false, fell = false, last = -1, stuck = 0; const fall = () => { if (over || fell) return; fell = true; film.pause(); if (started) finish(); else still(); };
    const playing = () => { if (started) return; started = true; setWalkOn(true); setHeld(`${name}-${stop}`); cb.current.onWalkStart(steps); };
    film.addEventListener('playing', playing); film.addEventListener('ended', finish); film.addEventListener('error', fall); film.currentTime = 0; film.play().catch(fall);
    const watch = window.setInterval(() => { if (hiddenRef.current) { stuck = 0; return; } if (film.currentTime === last) { if (++stuck >= 12) fall(); } else { last = film.currentTime; stuck = 0; } }, 500); // a stalled download must not strand the player
    return () => { over = true; clearInterval(watch); timers.forEach(clearTimeout); film.removeEventListener('playing', playing); film.removeEventListener('ended', finish); film.removeEventListener('error', fall); film.pause(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walking, stop, reduced]);
  useEffect(() => { const v = vids.current.get(`${name}-walk${stop}`); if (!walking || !v || reduced) return; if (hidden) v.pause(); else if (v.paused && v.currentTime > 0 && !v.ended) void v.play().catch(() => undefined); }, [hidden, walking, name, stop, reduced]);

  const pos = { objectPosition: `50% ${FOCUS_Y[name] * 100}%` }; const box = here && at.here ? coverRect(vp.w, vp.h, f.width, f.height, FOCUS_Y[name], at.here) : null;
  return (
    <div className="stage" data-stop={stop} data-walking={walking || undefined} data-framing={name} style={{ transform: `translateY(${-Math.round(tilt)}px)` }}>
      {f.stops.map((s, i) => (i === stop || i === stop + 1 ? <img key={s.still} src={asset(s.still)} alt="" draggable={false} style={pos} className={`layer still ${(slow === 'next' ? stop + 1 : stop) === i ? 'on' : ''}`} /> : null))}
      {(reduced || slow) && at.mid ? <img key={at.mid} src={asset(at.mid)} alt="" draggable={false} style={pos} className={`layer mid ${slow === 'mid' ? 'on' : ''}`} /> : null}
      {!reduced && f.stops.map((s, i) => {
        const near = i === stop || i === stop + 1; const w = `${name}-${i}`;
        return [
          s.walk ? <video key={`${name}-walk${i}`} data-key={`${name}-walk${i}`} ref={ref} src={i === stop || held === w ? asset(s.walk) : undefined} style={pos} muted playsInline preload="auto" aria-hidden tabIndex={-1} className={`layer walk ${i === stop && walkOn ? 'on' : held === w && i !== stop ? 'held' : ''}`} /> : null,
          <video key={`${name}-idle${i}`} data-key={`${name}-idle${i}`} ref={ref} src={near ? asset(s.idle) : undefined} style={pos} muted playsInline loop preload="auto" aria-hidden tabIndex={-1} className={`layer idle ${i === stop && idleOn === w ? 'on' : ''}`} />,
        ];
      })}
      {box && here ? <button type="button" className="hotspot" style={box} aria-label={here.label} onClick={here.onClick} /> : null}
    </div>
  );
}
