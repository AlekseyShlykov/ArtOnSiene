import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as PE } from 'react';
import type { Artwork } from '../game/types';
import { useSize } from '../hooks';
import { t } from '../i18n';
import { asset } from '../utils/asset';
import { Dialog } from './Dialog';
interface Props { items: Artwork[]; index: number; identified: boolean; closeLabel: string; onIndex(i: number): void; onClose(): void; action?: { label: string; onClick(): void }; onSeen(art: Artwork, position: number, ms: number): void }
interface View { k: number; x: number; y: number }
const FIT: View = { k: 1, x: 0, y: 0 };
const SWIPE = 56; // pixels a finger must travel sideways to change the painting
export function Inspector({ items, index, identified, closeLabel, onIndex, onClose, action, onSeen }: Props) {
  const art = items[index]!; const [ref, size] = useSize<HTMLDivElement>(); const [v, setV] = useState<View>(FIT); const [hi, setHi] = useState(false); const pts = useRef(new Map<number, { x: number; y: number }>()); const pinch = useRef<{ d: number; k: number } | null>(null);
  const [drag, setDrag] = useState(0); const press = useRef<{ x: number; y: number; many: boolean } | null>(null); const tap = useRef({ t: 0, x: 0, y: 0 }); const touch = useRef(false);
  const seen = useRef(onSeen); seen.current = onSeen;
  useEffect(() => { const t0 = performance.now(); setV(FIT); setDrag(0); setHi(false); return () => seen.current(art, index, Math.round(performance.now() - t0)); }, [art, index]);
  const { m, l } = art.images; const fit = Math.min(size.w / l.w, size.h / l.h) || 0; const w = l.w * fit, h = l.h * fit; const max = Math.max(3, fit ? 1.6 / fit : 3);
  const clamp = useCallback((n: View): View => { const k = Math.min(max, Math.max(1, n.k)); const mx = Math.max(0, (w * k - size.w) / 2), my = Math.max(0, (h * k - size.h) / 2); return { k, x: Math.min(mx, Math.max(-mx, n.x)), y: Math.min(my, Math.max(-my, n.y)) }; }, [max, w, h, size.w, size.h]);
  const zoom = useCallback((factor: number, cx = 0, cy = 0) => setV((p) => { const k = Math.min(max, Math.max(1, p.k * factor)), q = k / p.k; return clamp({ k, x: cx - (cx - p.x) * q, y: cy - (cy - p.y) * q }); }), [clamp, max]);
  useEffect(() => setV((p) => clamp(p)), [clamp]);
  useEffect(() => { const el = ref.current!; const f = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }; el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f); }, [ref, zoom]);
  const key = (e: React.KeyboardEvent) => { const d = 70; const go: Record<string, () => void> = { '+': () => zoom(1.35), '=': () => zoom(1.35), '-': () => zoom(1 / 1.35), '0': () => setV(FIT), ArrowLeft: () => (v.k > 1 ? setV((p) => clamp({ ...p, x: p.x + d })) : index > 0 && onIndex(index - 1)), ArrowRight: () => (v.k > 1 ? setV((p) => clamp({ ...p, x: p.x - d })) : index < items.length - 1 && onIndex(index + 1)), ArrowUp: () => setV((p) => clamp({ ...p, y: p.y + d })), ArrowDown: () => setV((p) => clamp({ ...p, y: p.y - d })) }; const f = go[e.key]; if (f) { e.preventDefault(); f(); } };
  const pt = (e: PE) => { const r = ref.current!.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }; };
  const down = (e: PE) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); const p = pt(e); pts.current.set(e.pointerId, p); pinch.current = null; touch.current = e.pointerType !== 'mouse'; if (pts.current.size === 1) press.current = { ...p, many: false }; else if (press.current) { press.current.many = true; setDrag(0); } };
  const move = (e: PE) => { const prev = pts.current.get(e.pointerId); if (!prev) return; const now = pt(e); pts.current.set(e.pointerId, now); const all = [...pts.current.values()]; if (all.length === 2) { const [a, b] = all as [typeof now, typeof now]; const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; if (pinch.current) zoom(d / pinch.current.d, cx, cy); pinch.current = { d, k: v.k }; } else if (v.k > 1) setV((p) => clamp({ ...p, x: p.x + now.x - prev.x, y: p.y + now.y - prev.y })); else if (press.current && !press.current.many && touch.current) { const d = now.x - press.current.x; const there = d < 0 ? index < items.length - 1 : index > 0; setDrag(there ? d : d * 0.25); } };
  const toggle = (x: number, y: number) => (v.k > 1 ? setV(FIT) : zoom(2.5, x, y));
  /** A finger can swipe to the next painting and tap twice to zoom; a mouse has buttons and a wheel for that. */
  const up = (e: PE) => {
    pts.current.delete(e.pointerId); pinch.current = null; const s = press.current; if (!s || pts.current.size) return; press.current = null; setDrag(0); if (s.many || !touch.current || e.type !== 'pointerup') return;
    const p = pt(e), dx = p.x - s.x, dy = p.y - s.y; if (v.k === 1 && Math.abs(dx) > SWIPE && Math.abs(dx) > 1.4 * Math.abs(dy)) { const to = index + (dx < 0 ? 1 : -1); if (items[to]) onIndex(to); return; }
    if (Math.hypot(dx, dy) > 10) return; const last = tap.current; if (e.timeStamp - last.t < 320 && Math.hypot(p.x - last.x, p.y - last.y) < 36) { tap.current = { t: 0, x: 0, y: 0 }; toggle(p.x, p.y); } else tap.current = { t: e.timeStamp, ...p };
  };
  const heading = useRef<HTMLHeadingElement>(null); useLayoutEffect(() => { heading.current?.focus(); }, []);
  const label = identified ? `${art.title}, ${art.artist}` : t.choose.painting(index + 1, items.length);
  return (
    <Dialog label={label} className="inspector" onClose={onClose}>
      <div className="inspector-in" onKeyDown={key}>
        <header><h2 ref={heading} tabIndex={-1}>{label}</h2><button type="button" className="link" onClick={onClose}>{closeLabel}</button></header>
        <div ref={ref} className="lens" data-zoomed={v.k > 1 || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={(e) => { if (touch.current) return; const r = ref.current!.getBoundingClientRect(); toggle(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }}>
          <div className="plate" data-settle={(v.k === 1 && drag === 0) || undefined} style={{ width: w, height: h, transform: `translate(-50%, -50%) translate(${v.x + drag}px, ${v.y}px) scale(${v.k})` }}>
            <img key={m.src} src={asset(m.src)} alt={identified ? `${art.title}. ${art.neutralDescription}` : art.neutralDescription} draggable={false} />
            <img key={l.src} src={asset(l.src)} alt="" draggable={false} className={hi ? 'hi on' : 'hi'} onLoad={() => setHi(true)} />
          </div>
        </div>
        <footer>
          <div className="tools"><button type="button" onClick={() => zoom(1 / 1.35)} disabled={v.k <= 1} aria-label={t.inspect.zoomOut}>−</button><button type="button" onClick={() => zoom(1.35)} disabled={v.k >= max - 0.001} aria-label={t.inspect.zoomIn}>+</button><button type="button" className="text" onClick={() => setV(FIT)} disabled={v.k <= 1}>{t.inspect.fit}</button></div>
          {items.length > 1 ? <div className="tools"><button type="button" className="text" disabled={index === 0} onClick={() => onIndex(index - 1)}>{t.inspect.previous}</button><button type="button" className="text" disabled={index === items.length - 1} onClick={() => onIndex(index + 1)}>{t.inspect.next}</button></div> : null}
          {action ? <button type="button" className="primary" onClick={action.onClick}>{action.label}</button> : null}
        </footer>
        <p className="sr" role="status">{t.inspect.help}</p>
      </div>
    </Dialog>
  );
}
