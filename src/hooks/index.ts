import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
const sub = (event: string, target: () => EventTarget) => (f: () => void) => { const x = target(); x.addEventListener(event, f); return () => x.removeEventListener(event, f); };
const onResize = sub('resize', () => window), onVisible = sub('visibilitychange', () => document);
export const useViewport = () => { const w = useSyncExternalStore(onResize, () => window.innerWidth), h = useSyncExternalStore(onResize, () => window.innerHeight); return { w, h }; };
export const usePageHidden = () => useSyncExternalStore(onVisible, () => document.hidden);
const motionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');
const onMotion = (f: () => void) => { const q = motionQuery(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); };
export const useSystemReducedMotion = () => useSyncExternalStore(onMotion, () => motionQuery().matches);
export function useSize<T extends HTMLElement>() { const ref = useRef<T>(null); const [size, set] = useState({ w: 0, h: 0 }); useEffect(() => { const el = ref.current; if (!el) return; const read = () => set((p) => { const w = el.clientWidth, h = el.clientHeight; return p.w === w && p.h === h ? p : { w, h }; }); read(); const o = new ResizeObserver(read); o.observe(el); return () => o.disconnect(); }, []); return [ref, size] as const; }
/** Keeps something mounted for a moment after it is dismissed, so it can leave gracefully. */
export function usePresence(show: boolean, ms: number) { const [mounted, set] = useState(show); useEffect(() => { if (show) { set(true); return; } const t = setTimeout(() => set(false), ms); return () => clearTimeout(t); }, [show, ms]); return show || mounted; }
