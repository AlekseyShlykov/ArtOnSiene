import { useEffect, useRef } from 'react';
import { t } from '../i18n';
export function Summary({ found, of, onCollection, onRestart, onCredits }: { found: number; of: number; onCollection(): void; onRestart(): void; onCredits(): void }) {
  const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus({ preventScroll: true }), []);
  return (
    <main className="page summary"><div className="page-in">
      <h2 ref={h} tabIndex={-1}>{t.summary.title}</h2>
      <p className="score">{t.summary.score(found, of)}</p>
      <div className="prose"><p>{found === of ? t.summary.noteAll : t.summary.note}</p><p>{t.summary.body}</p></div>
      <div className="actions"><button type="button" className="primary" onClick={onCollection}>{t.summary.collection}</button><button type="button" className="secondary" onClick={onRestart}>{t.summary.again}</button></div>
      <footer className="small-links"><button type="button" className="link" onClick={onCredits}>{t.summary.credits}</button></footer>
    </div></main>
  );
}
