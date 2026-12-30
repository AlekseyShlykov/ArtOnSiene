import { t } from '../i18n';
export function Opening({ hasSave, damaged, onBegin, onResume, onRestart, onCredits, onPrivacy }: { hasSave: boolean; damaged: boolean; onBegin(): void; onResume(): void; onRestart(): void; onCredits(): void; onPrivacy(): void }) {
  return (
    <main className="page opening">
      <div className="page-in">
        <h1>{t.title}</h1>
        <p className="subtitle">{t.subtitle}</p>
        <div className="prose">{t.opening.narrative.map((p) => <p key={p}>{p}</p>)}</div>
        {damaged ? <p className="notice" role="status">{t.opening.damaged}</p> : null}
        <div className="actions">
          {hasSave ? <><button type="button" className="primary" onClick={onResume}>{t.opening.resume}</button><button type="button" className="secondary" onClick={onRestart}>{t.opening.restart}</button></> : <button type="button" className="primary" onClick={onBegin}>{t.opening.begin}</button>}
        </div>
        <footer className="small-links"><button type="button" className="link" onClick={onCredits}>{t.settings.credits}</button><button type="button" className="link" onClick={onPrivacy}>{t.settings.privacy}</button></footer>
      </div>
    </main>
  );
}
