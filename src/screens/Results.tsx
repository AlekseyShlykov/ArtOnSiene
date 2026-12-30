import { useEffect, useMemo, useRef } from 'react';
import { ArtImage } from '../components/ArtImage';
import { Gallery } from '../components/Gallery';
import { chapter } from '../game/data';
import { money, results } from '../game/results';
import type { Entry } from '../game/state';
import type { Artwork, Save } from '../game/types';
import { t } from '../i18n';
interface Props { save: Save; entries: Entry[]; onInspect(arts: Artwork[], index: number): void; onShare(): void; onRestart(): void; onCredits(): void }
/** The end of the journey. This is the only page that shows prices. */
export function Results({ save, entries, onInspect, onShare, onRestart, onCredits }: Props) {
  const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus({ preventScroll: true }), []); const r = useMemo(() => results(save, entries), [save, entries]); const s = t.results;
  return (
    <main className="results"><div className="results-in">
      <header><h1 ref={h} tabIndex={-1}>{s.title}</h1><p className="title">{s.titles[r.titleIndex]}</p></header>
      <section className="figures">
        <div className="figure"><p className="big">{r.found} / {r.of}</p><p>{s.recognized}</p><p className="dim">{s.chance(r.chance.toLocaleString(t.locale, { maximumFractionDigits: 0 }))}</p></div>
        <div className="figure"><h2>{s.value}</h2>{r.valued ? <><p className="big">{money(r.low, r.high)}</p><p>{s.coverage(r.valued, r.of)}</p></> : <p>{s.noValue}</p>}<details><summary>{s.valueInfo}</summary><p>{s.valueNote}</p></details></div>
        <div className="figure"><h2>{s.eras}</h2><ul className="eras">{r.eras.map((e) => <li key={e.chapterId}><span>{chapter(e.chapterId).name}</span><span className="bar" aria-hidden>{Array.from({ length: e.of }, (_, i) => <i key={i} data-on={i < e.found || undefined} />)}</span><span className="num">{s.eraScore(e.found, e.of)}</span></li>)}</ul></div>
      </section>
      <dl className="facts">
        <div><dt>{s.artists}</dt><dd>{r.artists}</dd></div>
        {r.often ? <div><dt>{s.often}</dt><dd>{r.often.artist}</dd></div> : null}
        {r.best ? <div className="best"><dt>{s.best}</dt><dd><button type="button" className="frame" style={{ aspectRatio: `${r.best.art.images.m.w} / ${r.best.art.images.m.h}` }} aria-label={`${t.collection.look}: ${r.best.art.title}`} onClick={() => onInspect([r.best!.art], 0)}><ArtImage art={r.best.art} alt="" sizes="120px" eager /></button><span><cite>{r.best.art.title}</cite>, {r.best.art.artist}, {money(r.best.low, r.best.high)}</span></dd></div> : null}
      </dl>
      <div className="actions row"><button type="button" className="primary" onClick={onShare}>{s.share}</button><button type="button" className="secondary" onClick={onRestart}>{s.again}</button></div>
      <Gallery entries={entries} priced onInspect={onInspect} />
      <footer><p className="reflection">{s.reflection}</p><button type="button" className="link" onClick={onCredits}>{s.credits}</button></footer>
    </div></main>
  );
}
