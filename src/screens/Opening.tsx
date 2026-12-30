import { Language } from '../components/Language';
import { t, type Lang } from '../i18n';
export function Opening({ hasSave, damaged, onBegin, onResume, onRestart, onLanguage, onCredits, onPrivacy }: { hasSave: boolean; damaged: boolean; onBegin(): void; onResume(): void; onRestart(): void; onLanguage(l: Lang): void; onCredits(): void; onPrivacy(): void }) {
  return (
    <main className="page opening">
      <div className="page-in">
        <h1>{t.title}</h1>
        <div className="prose large"><p>{t.opening.narrative}</p></div>
        {damaged ? <p className="notice" role="status">{t.opening.damaged}</p> : null}
        <div className="actions">
          {hasSave ? <><button type="button" className="primary" onClick={onResume}>{t.opening.resume}</button><button type="button" className="secondary" onClick={onRestart}>{t.opening.restart}</button></> : <button type="button" className="primary" onClick={onBegin}>{t.opening.begin}</button>}
        </div>
        <footer className="small-links"><Language bare onChange={onLanguage} /><button type="button" className="link" onClick={onCredits}>{t.settings.credits}</button><button type="button" className="link" onClick={onPrivacy}>{t.settings.privacy}</button></footer>
      </div>
    </main>
  );
}
