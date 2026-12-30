import { Dialog } from '../components/Dialog';
import { Gallery } from '../components/Gallery';
import type { Entry } from '../game/state';
import type { Artwork } from '../game/types';
import { t } from '../i18n';
export function Collection({ entries, priced, onInspect, onClose }: { entries: Entry[]; priced: boolean; onInspect(arts: Artwork[], index: number): void; onClose(): void }) {
  return (
    <Dialog label={t.collection.title} className="sheet-dialog collection" onClose={onClose}>
      <div className="scroll">
        <header><h2>{t.collection.title}</h2><button type="button" className="link" onClick={onClose}>{t.collection.close}</button></header>
        <Gallery entries={entries} priced={priced} onInspect={onInspect} />
      </div>
    </Dialog>
  );
}
