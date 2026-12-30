import { useCallback, useState } from 'react';
import type { Artwork } from '../game/types';
import { t } from '../i18n';
import { asset } from '../utils/asset';
/** A painting, always whole and untouched. If the file fails, it retries by itself, then offers a button. */
export function ArtImage(p: { art: Artwork; sizes: string; alt: string; eager?: boolean }) { return <Picture key={p.art.id} {...p} />; }
function Picture({ art, sizes, alt, eager }: { art: Artwork; sizes: string; alt: string; eager?: boolean }) {
  const [tries, setTries] = useState(0); const [failed, setFailed] = useState(false); const [ready, setReady] = useState(false);
  const ref = useCallback((el: HTMLImageElement | null) => { if (el?.complete && el.naturalWidth) setReady(true); }, []); // already in the cache
  const u = (p: string) => asset(p) + (tries ? `?retry=${tries}` : ''); const { s, m, l } = art.images;
  if (failed) return <span className="art-failed" role="alert"><span>{t.image.failed}</span><span role="button" tabIndex={0} className="link" onClick={(e) => { e.stopPropagation(); setTries((n) => n + 1); setFailed(false); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setTries((n) => n + 1); setFailed(false); } }}>{t.image.retry}</span></span>;
  return <img ref={ref} className={`art ${ready ? 'ready' : ''}`} src={u(m.src)} srcSet={`${u(s.src)} ${s.w}w, ${u(m.src)} ${m.w}w, ${u(l.src)} ${l.w}w`} sizes={sizes} width={m.w} height={m.h} alt={alt} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setReady(true)} onError={() => { if (tries < 2) setTimeout(() => setTries((n) => n + 1), 600 * (tries + 1)); else setFailed(true); }} />;
}
