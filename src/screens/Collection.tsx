import { ArtImage } from '../components/ArtImage';
import { Caption } from '../components/Caption';
import { Dialog } from '../components/Dialog';
import { artwork, round } from '../game/data';
import type { Entry } from '../game/state';
import { t } from '../i18n';
export function Collection({ entries, onInspect, onClose }: { entries: Entry[]; onInspect(index: number): void; onClose(): void }) {
  return (
    <Dialog label={t.collection.title} className="sheet-dialog collection" onClose={onClose}>
      <div className="scroll">
        <header><div><h2>{t.collection.title}</h2>{entries.length ? <p className="added">{t.collection.count(entries.length)}</p> : null}</div><button type="button" className="link" onClick={onClose}>{t.collection.close}</button></header>
        {entries.length ? <ul className="gallery">{entries.map((e, i) => { const a = artwork(e.artworkId); return (
          <li key={e.artworkId}><button type="button" className="frame" style={{ aspectRatio: `${a.images.m.w} / ${a.images.m.h}` }} aria-label={`${t.collection.look}: ${a.title}`} onClick={() => onInspect(i)}><ArtImage art={a} alt={`${a.title}. ${a.neutralDescription}`} sizes="(max-width: 700px) 92vw, 40vw" /></button>
            <Caption art={a} link full /><p className="why">{e.recognised ? round(e.roundId).significance : a.note}</p>{e.recognised ? <p className="mark">{t.collection.recognised}</p> : null}</li>); })}</ul> : <p className="empty">{t.collection.empty}</p>}
      </div>
    </Dialog>
  );
}
