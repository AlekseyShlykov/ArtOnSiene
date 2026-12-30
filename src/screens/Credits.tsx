import { useMemo, useState } from 'react';
import { isRemote } from '../analytics';
import { Dialog } from '../components/Dialog';
import { artworks, institutions } from '../game/data';
import { lang, t } from '../i18n';
export function Credits({ onClose }: { onClose(): void }) {
  const [list, setList] = useState(false); const c = t.credits; const sorted = useMemo(() => [...artworks].sort((a, b) => a.artist.localeCompare(b.artist, lang === 'ru' ? 'ru' : 'fr') || a.yearBegin - b.yearBegin), []);
  return (
    <Dialog label={c.title} className="sheet-dialog credits" onClose={onClose}>
      <div className="scroll">
        <header><h2>{c.title}</h2><button type="button" className="link" onClick={onClose}>{c.close}</button></header>
        <p className="author">{c.by} {c.author}<br /><a href={c.site} target="_blank" rel="noreferrer">{c.siteName}</a></p>
        <section className="prose"><h3>{c.methodTitle}</h3>{c.method.map((p) => <p key={p}>{p}</p>)}</section>
        <section className="prose"><h3>{t.privacy.title}</h3>{t.privacy.body.map((p) => <p key={p}>{p}</p>)}<p>{isRemote() ? t.privacy.remote : t.privacy.none}</p></section>
        <section className="prose"><h3>{c.museums}</h3><ul className="museums">{institutions.map((m) => <li key={m.id}><p className="who">{m.name}</p><p>{c.count(artworks.filter((a) => a.institutionId === m.id).length)}. {m.policy}.{m.repository ? ` ${c.via(m.repository)}.` : ''}</p><p><a href={m.collectionUrl} target="_blank" rel="noreferrer">{c.collection}</a> <a href={m.policyUrl} target="_blank" rel="noreferrer">{c.policy}</a></p></li>)}</ul><p>{c.endorse}</p>
          {list ? <ul className="works">{sorted.map((a) => <li key={a.id}>{a.artist}, <a href={a.objectUrl} target="_blank" rel="noreferrer"><cite>{a.title}</cite></a>, {a.date}. {a.institution}, {a.museumObjectId}. {a.creditLine}. {a.rights.reproductionLicence}.</li>)}</ul> : <p><button type="button" className="link" onClick={() => setList(true)}>{c.show}</button></p>}</section>
        <section className="prose"><h3>{c.otherTitle}</h3><ul>{c.other.map((p) => <li key={p}>{p}</li>)}</ul></section>
      </div>
    </Dialog>
  );
}
