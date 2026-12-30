import { useEffect, useRef, useState } from 'react';
import { ArtImage } from '../components/ArtImage';
import type { Artwork } from '../game/types';
import { useSize, useViewport } from '../hooks';
import { t } from '../i18n';
import { hang } from '../utils/layout';
interface Props { items: Artwork[]; selected: string | null; onSelect(id: string): void; onInspect(index: number): void; onTake(): void; onBack(): void }
/** The merchant's paintings, hung together. Every painting gets the same area, the same edge and the same neutral wall. */
export function Choosing({ items, selected, onSelect, onInspect, onTake, onBack }: Props) {
  const [ref, size] = useSize<HTMLDivElement>(); const { w: vw } = useViewport(); const [ready, setReady] = useState(false); const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h.current?.focus({ preventScroll: true }); setReady(true); }, []);
  const gap = vw < 700 ? 14 : 34; const boxes = hang(items.map((a) => a.images.m.w / a.images.m.h), size.w, size.h, gap); const n = selected ? items.findIndex((a) => a.id === selected) + 1 : 0;
  return (
    <div className="choosing">
      <header><h2 ref={h} tabIndex={-1}>{t.choose.question}</h2><button type="button" className="link" onClick={onBack}>{t.choose.back}</button></header>
      <div className="wall" ref={ref} role="group" aria-label={t.choose.question}>
        {ready && size.w > 0 ? items.map((a, i) => { const b = boxes[i]!; const on = a.id === selected; return (
          <button key={a.id} type="button" className="painting" aria-pressed={on} data-position={i + 1} aria-label={`${t.choose.painting(i + 1, items.length)}. ${a.neutralDescription}`} style={{ left: b.x, top: b.y, width: b.w, height: b.h }} onClick={() => (on ? onInspect(i) : onSelect(a.id))} onDoubleClick={() => onInspect(i)}>
            <ArtImage art={a} alt="" eager sizes={`${Math.ceil(b.w)}px`} />
          </button>); }) : null}
      </div>
      <footer aria-live="polite">
        <p className="status">{n ? t.choose.selected(n) : t.choose.hint}</p>
        <div className="actions row" data-idle={!n || undefined}><button type="button" className="secondary" disabled={!n} onClick={() => onInspect(n - 1)}>{t.choose.look}</button><button type="button" className="primary" disabled={!n} onClick={onTake}>{t.choose.take}</button></div>
      </footer>
    </div>
  );
}
