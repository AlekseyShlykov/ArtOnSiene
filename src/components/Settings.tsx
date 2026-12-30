import type { MotionPref, Prefs } from '../game/storage';
import { isRemote } from '../analytics';
import { t, type Lang } from '../i18n';
import { Dialog } from './Dialog';
import { Language } from './Language';
interface Props { prefs: Prefs; inGame: boolean; onPrefs(p: Partial<Prefs>): void; onLanguage(l: Lang): void; onRestart(): void; onOpening(): void; onCredits(): void; onPrivacy(): void; onClose(): void }
export function Settings({ prefs, inGame, onPrefs, onLanguage, onRestart, onOpening, onCredits, onPrivacy, onClose }: Props) {
  const s = t.settings; const motions: [MotionPref, string][] = [['system', s.motionSystem], ['full', s.motionFull], ['reduced', s.motionReduced]];
  return (
    <Dialog label={s.title} className="small-dialog" onClose={onClose}>
      <div className="small-in"><h2>{s.title}</h2>
        <Language onChange={onLanguage} />
        <label className="check"><input type="checkbox" checked={prefs.sound} onChange={(e) => onPrefs({ sound: e.target.checked })} /> {s.sound}</label>
        <label className="range">{s.volume}<input type="range" min={0} max={1} step={0.05} value={prefs.volume} disabled={!prefs.sound} onChange={(e) => onPrefs({ volume: Number(e.target.value) })} /></label>
        <fieldset><legend>{s.motion}</legend>{motions.map(([v, l]) => <label className="check" key={v}><input type="radio" name="motion" checked={prefs.motion === v} onChange={() => onPrefs({ motion: v })} /> {l}</label>)}</fieldset>
        {isRemote() ? <label className="check"><input type="checkbox" checked={prefs.analytics === 'granted'} onChange={(e) => onPrefs({ analytics: e.target.checked ? 'granted' : 'denied' })} /> {s.analytics}</label> : null}
        <div className="stack">{inGame ? <><button type="button" className="link" onClick={onOpening}>{s.opening}</button><button type="button" className="link" onClick={onRestart}>{s.restart}</button></> : null}<button type="button" className="link" onClick={onCredits}>{s.credits}</button><button type="button" className="link" onClick={onPrivacy}>{s.privacy}</button></div>
        <div className="actions"><button type="button" className="primary" onClick={onClose}>{s.close}</button></div>
      </div>
    </Dialog>
  );
}
