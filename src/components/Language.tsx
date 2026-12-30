import { lang, LANGUAGES, t, type Lang } from '../i18n';
/** The languages under their own names. A native list is the easiest thing to use on a phone. */
export function Language({ bare, onChange }: { /** Without a visible label. */ bare?: boolean; onChange(l: Lang): void }) {
  return <label className="language"><span className={bare ? 'sr' : ''}>{t.settings.language}</span><select value={lang} onChange={(e) => onChange(e.target.value as Lang)}>{Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}</select></label>;
}
