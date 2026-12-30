import { useEffect, useRef } from 'react';
import { ArtImage } from '../components/ArtImage';
import { artwork } from '../game/data';
import type { Entry } from '../game/state';
import type { Artwork, Chapter } from '../game/types';
import { t } from '../i18n';
/** The end of a period: its score and its paintings. No prices yet. */
export function Summary({ chapter, next, entries, onInspect, onNext }: { chapter: Chapter; next: Chapter; entries: Entry[]; onInspect(arts: Artwork[], index: number): void; onNext(): void }) {
  const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus({ preventScroll: true }), []); const arts = entries.map((e) => artwork(e.artworkId));
  return (
    <main className="page below summary"><div className="page-in">
      <h2 ref={h} tabIndex={-1}>{chapter.name}</h2>
      <p className="score">{t.summary.score(entries.filter((e) => e.recognised).length, entries.length)}</p>
      <ul className="thumbs">{arts.map((a, i) => <li key={a.id} data-found={entries[i]!.recognised || undefined}><button type="button" className="frame" style={{ aspectRatio: `${a.images.m.w} / ${a.images.m.h}` }} aria-label={`${t.collection.look}: ${a.title}, ${a.artist}`} onClick={() => onInspect(arts, i)}><ArtImage art={a} alt="" sizes="170px" eager /></button></li>)}</ul>
      <div className="actions"><button type="button" className="primary" onClick={onNext}>{t.summary.onward(next.settingYear)}</button></div>
    </div></main>
  );
}
