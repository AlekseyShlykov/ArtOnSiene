import { useEffect, useRef, type CSSProperties } from 'react';
import { ArtImage } from '../components/ArtImage';
import { Caption } from '../components/Caption';
import type { Artwork, Round } from '../game/types';
import { t } from '../i18n';
interface Props { round: Round; items: Artwork[]; pickId: string; /** Where the button leads. */ next: 'stall' | 'summary' | 'results'; onInspect(index: number): void; onContinue(): void }
export function Reveal({ round, items, pickId, next, onInspect, onContinue }: Props) {
  const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus({ preventScroll: true }), []);
  const target = items.find((a) => a.id === round.targetId)!, pick = items.find((a) => a.id === pickId)!, found = pick.id === target.id; const rest = items.filter((a) => a.id !== target.id && a.id !== pick.id);
  const big = (a: Artwork, label: string, text: string) => (
    <article className="featured" key={a.id}>
      <button type="button" className="frame" style={{ aspectRatio: `${a.images.m.w} / ${a.images.m.h}`, '--r': a.images.m.w / a.images.m.h } as CSSProperties} aria-label={`${t.choose.look}: ${a.title}`} onClick={() => onInspect(items.indexOf(a))}><ArtImage art={a} alt={`${a.title}. ${a.neutralDescription}`} eager sizes="(max-width: 700px) 92vw, 46vw" /></button>
      <div className="about"><h3>{label}</h3><p className="why">{text}</p><Caption art={a} link /></div>
    </article>);
  return (
    <div className="reveal">
      <div className="scroll">
        <header><h2 ref={h} tabIndex={-1}>{found ? t.reveal.found : t.reveal.other}</h2><p className="sr">{t.reveal.added}</p></header>
        <div className={`pair ${found ? 'one' : 'two'}`}>{found ? big(target, t.reveal.both, round.significance) : <>{big(target, t.reveal.history, round.significance)}{big(pick, t.reveal.yours, pick.note)}</>}</div>
        {rest.length ? <section className="rest"><h3>{t.reveal.rest}</h3><ul>{rest.map((a) => <li key={a.id}><button type="button" className="frame" style={{ aspectRatio: `${a.images.m.w} / ${a.images.m.h}` }} aria-label={`${t.choose.look}: ${a.title}`} onClick={() => onInspect(items.indexOf(a))}><ArtImage art={a} alt={`${a.title}. ${a.neutralDescription}`} sizes="260px" /></button><Caption art={a} /></li>)}</ul></section> : null}
      </div>
      <footer><button type="button" className="primary" onClick={onContinue}>{next === 'results' ? t.reveal.finish : next === 'summary' ? t.reveal.chapterEnd : t.reveal.onward}</button></footer>
    </div>
  );
}
