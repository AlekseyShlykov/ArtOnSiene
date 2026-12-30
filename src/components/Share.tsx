import { useEffect, useMemo, useState } from 'react';
import { track } from '../analytics';
import { results } from '../game/results';
import type { Entry } from '../game/state';
import type { Save } from '../game/types';
import { t } from '../i18n';
import { cardPaintings, drawCard, gameUrl, shareText, SIZE, type Format } from '../utils/share';
import { Dialog } from './Dialog';

export function Share({ save, entries, onClose }: { save: Save; entries: Entry[]; onClose(): void }) {
  const s = t.share; const r = useMemo(() => results(save, entries), [save, entries]); const [format, setFormat] = useState<Format>('portrait'); const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null); const [said, setSaid] = useState('');
  useEffect(() => {
    let live = true, url = ''; setCard(null);
    drawCard(format, r, cardPaintings(entries)).then((blob) => { if (!live) return; url = URL.createObjectURL(blob); setCard({ blob, url }); track('share_card_generated', { card_format: format, total_score: r.found }); }).catch(() => undefined);
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [format, r, entries]);
  const copy = async (text: string, link: boolean) => { try { await navigator.clipboard.writeText(text); setSaid(s.copied); if (link) track('game_link_copied', {}); } catch { setSaid(s.failed); } };
  const name = `before-they-were-masterpieces-${format}.png`;
  const native = async () => {
    const data: ShareData = { title: t.title, text: shareText(r), url: gameUrl() }; const file = card ? new File([card.blob], name, { type: 'image/png' }) : null; if (file && navigator.canShare?.({ files: [file] })) data.files = [file];
    track('share_requested', { share_method: 'native' }); try { await navigator.share(data); track('share_completed', { share_method: 'native' }); } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setSaid(s.failed); }
  };
  const [w, h] = SIZE[format];
  return (
    <Dialog label={s.title} className="small-dialog share" onClose={onClose}>
      <div className="small-in">
        <h2>{s.title}</h2>
        <fieldset className="formats"><legend className="sr">{s.title}</legend>{(['portrait', 'landscape'] as const).map((f) => <label className="check" key={f}><input type="radio" name="format" checked={format === f} onChange={() => setFormat(f)} /> {s[f]}</label>)}</fieldset>
        <div className="card" style={{ aspectRatio: `${w} / ${h}` }}>{card ? <img src={card.url} alt={`${s.alt}: ${shareText(r)}`} width={w} height={h} /> : null}</div>
        <div className="actions row">
          {card ? <a className="primary" href={card.url} download={name} onClick={() => track('share_card_downloaded', { card_format: format })}>{s.download}</a> : <button type="button" className="primary" disabled>{s.download}</button>}
          {'share' in navigator ? <button type="button" className="secondary" onClick={native}>{s.native}</button> : null}
        </div>
        <div className="small-links"><button type="button" className="link" onClick={() => copy(gameUrl(), true)}>{s.link}</button><button type="button" className="link" onClick={() => copy(`${shareText(r)} ${gameUrl()}`, false)}>{s.text}</button><button type="button" className="link" onClick={onClose}>{s.close}</button><span role="status">{said}</span></div>
      </div>
    </Dialog>
  );
}
