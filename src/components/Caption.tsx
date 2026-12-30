import type { Artwork } from '../game/types';
import { t } from '../i18n';
export function Caption({ art, link, full }: { art: Artwork; link?: boolean; full?: boolean }) {
  return (
    <div className="caption">
      <p className="who">{art.artist}</p>
      <p><cite lang={art.titleEn ? 'fr' : undefined}>{art.title}</cite>, {art.date}</p>
      {full ? <p className="dim">{[art.medium, art.dimensions].filter(Boolean).join(', ')}</p> : null}
      <p className="dim">{art.institution}</p>
      {link ? <p><a href={art.objectUrl} target="_blank" rel="noreferrer">{t.reveal.source}</a></p> : null}
    </div>
  );
}
