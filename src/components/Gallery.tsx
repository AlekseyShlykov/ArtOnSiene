import { useMemo, useState } from 'react';
import { artwork, chapter, round, valuation } from '../game/data';
import { money } from '../game/results';
import type { Entry } from '../game/state';
import type { Artwork } from '../game/types';
import { lang, t } from '../i18n';
import { ArtImage } from './ArtImage';
import { Caption } from './Caption';

type Show = 'all' | 'found' | 'others' | `era:${string}`;
type Sort = 'order' | 'date' | 'artist' | 'value';
const middle = (e: Entry) => { const v = valuation(e.artworkId); return v ? v.low + v.high : -1; };
const surname = (a: Artwork) => a.artist.split(' ').at(-1)!;

/** The player's paintings. Prices appear only once the journey is over. */
export function Gallery({ entries, priced, onInspect }: { entries: readonly Entry[]; priced: boolean; onInspect(arts: Artwork[], index: number): void }) {
  const [show, setShow] = useState<Show>('all'); const [sort, setSort] = useState<Sort>('order'); const c = t.collection;
  const eras = useMemo(() => [...new Set(entries.map((e) => e.chapterId))], [entries]);
  const list = useMemo(() => {
    const kept = entries.filter((e) => (show === 'all' ? true : show === 'found' ? e.recognised : show === 'others' ? !e.recognised : e.chapterId === show.slice(4)));
    const art = (e: Entry) => artwork(e.artworkId);
    if (sort === 'date') kept.sort((a, b) => art(a).yearEnd - art(b).yearEnd); if (sort === 'artist') kept.sort((a, b) => surname(art(a)).localeCompare(surname(art(b)), lang === 'ru' ? 'ru' : 'fr')); if (sort === 'value') kept.sort((a, b) => middle(b) - middle(a));
    return kept;
  }, [entries, show, sort]);
  if (!entries.length) return <p className="empty">{c.empty}</p>;
  const arts = list.map((e) => artwork(e.artworkId)); const sorts: [Sort, string][] = [['order', c.order], ['date', c.date], ['artist', c.artist], ...(priced ? [['value', c.value] as [Sort, string]] : [])];
  return (
    <>
      {entries.length > 1 ? <div className="controls">
        <label>{c.show} <select value={show} onChange={(e) => setShow(e.target.value as Show)}><option value="all">{c.all}</option>{eras.length > 1 ? eras.map((id) => <option key={id} value={`era:${id}`}>{chapter(id).name}</option>) : null}<option value="found">{c.found}</option><option value="others">{c.others}</option></select></label>
        <label>{c.sort} <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>{sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      </div> : null}
      {list.length ? <ul className="gallery">{list.map((e, i) => { const a = arts[i]!, v = valuation(a.id); return (
        <li key={a.id}>
          <button type="button" className="frame" style={{ aspectRatio: `${a.images.m.w} / ${a.images.m.h}` }} aria-label={`${c.look}: ${a.title}`} onClick={() => onInspect(arts, i)}><ArtImage art={a} alt={`${a.title}. ${a.neutralDescription}`} sizes="(max-width: 700px) 92vw, 30vw" /></button>
          <Caption art={a} link />
          <p className="why">{e.recognised ? round(e.roundId).significance : a.note}</p>
          {e.recognised ? <p className="mark">{c.recognised}</p> : null}
          {priced ? <p className={v ? 'price' : 'price dim'}>{v ? money(v.low, v.high) : c.unknownValue}</p> : null}
        </li>); })}</ul> : <p className="empty" role="status">{c.none}</p>}
    </>
  );
}
