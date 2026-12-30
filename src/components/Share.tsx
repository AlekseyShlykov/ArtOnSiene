import { useEffect, useMemo, useState } from 'react';
import { track } from '../analytics';
import { results } from '../game/results';
import type { Entry } from '../game/state';
import type { Save } from '../game/types';
import { t } from '../i18n';
import { cardPaintings, drawCard, message, networks, resultUrl, shareText, SIZE, type Format } from '../utils/share';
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
    // The picture goes alone. Together with a link, some apps (Telegram among them) keep only the link.
    const data: ShareData = pictures && card ? { files: [new File([card.blob], name, { type: 'image/png' })] } : { title: t.title, text: message(r), url: resultUrl(r) };
    track('share_requested', { share_method: 'native' }); try { await navigator.share(data); track('share_completed', { share_method: 'native' }); } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setSaid(s.failed); }
  };
  const [w, h] = SIZE[format]; const canShare = 'share' in navigator, first = canShare && window.matchMedia('(pointer: coarse)').matches, pictures = useMemo(() => canShare && !!navigator.canShare?.({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }), [canShare]); // on a phone the share sheet comes first: it also saves to photos
  const download = (kind: string) => (card ? <a key="save" className={kind} href={card.url} download={name} onClick={() => track('share_card_downloaded', { card_format: format })}>{s.download}</a> : <button key="save" type="button" className={kind} disabled>{s.download}</button>);
  const send = (kind: string) => (canShare ? <button key="send" type="button" className={kind} disabled={pictures && !card} onClick={native}>{pictures ? s.picture : s.native}</button> : null);
  return (
    <Dialog label={s.title} className="small-dialog share" onClose={onClose}>
      <div className="small-in">
        <header><h2>{s.title}</h2><button type="button" className="link" onClick={onClose}>{s.close}</button></header>
        <fieldset className="formats"><legend className="sr">{s.title}</legend>{(['portrait', 'story', 'landscape'] as const).map((f) => <label className="check" key={f}><input type="radio" name="format" checked={format === f} onChange={() => setFormat(f)} /> {s[f]}</label>)}</fieldset>
        <div className="card" style={{ aspectRatio: `${w} / ${h}` }}>{card ? <img src={card.url} alt={`${s.alt}: ${shareText(r)}`} width={w} height={h} /> : null}</div>
        <div className="networks" role="group" aria-label={s.title}>{networks(r).map((n) => <a key={n.id} href={n.href} target="_blank" rel="noopener noreferrer" onClick={() => track('share_requested', { share_method: n.id })}>{n.name}</a>)}</div>
        <div className="actions row">
          {first ? <>{send('primary')}{download('secondary')}</> : <>{download('primary')}{send('secondary')}</>}
        </div>
        <div className="small-links"><button type="button" className="link" onClick={() => copy(resultUrl(r), true)}>{s.link}</button><button type="button" className="link" onClick={() => copy(`${message(r)}\n${resultUrl(r)}`, false)}>{s.text}</button><span role="status">{said}</span></div>
      </div>
    </Dialog>
  );
}
