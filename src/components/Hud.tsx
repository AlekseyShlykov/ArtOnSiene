import type { Chapter } from '../game/types';
import { t } from '../i18n';
interface Props { chapter: Chapter; merchant: number; of: number; done: number; count: number; sound: boolean; hidden: boolean; onCollection(): void; onSound(): void; onSettings(): void }
/** A running head, as in a book: where, when, how far. */
export function Hud({ chapter, merchant, of, done, count, sound, hidden, onCollection, onSound, onSettings }: Props) {
  return (
    <div className="hud" data-hidden={hidden || undefined} inert={hidden}>
      <p className="where"><span className="period">{chapter.name}, </span>{chapter.settingYear}</p>
      <div className="progress"><p>{merchant ? t.hud.merchant(merchant, of) : ''}</p><span className="ticks" role="img" aria-label={t.hud.progress(done, of)}>{Array.from({ length: of }, (_, i) => <i key={i} data-done={i < done || undefined} data-here={i === merchant - 1 || undefined} />)}</span></div>
      <nav><button type="button" onClick={onCollection}>{t.hud.collection(count)}</button><button type="button" className="sound" aria-pressed={sound} aria-label={sound ? t.hud.soundOff : t.hud.soundOn} onClick={onSound}><span className={sound ? '' : 'off'}>{t.hud.sound}</span></button><button type="button" onClick={onSettings}>{t.hud.settings}</button></nav>
    </div>
  );
}
