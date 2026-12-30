import type { Chapter } from '../game/types';
import { t } from '../i18n';
interface Props { chapter: Chapter; /** Choices in each period, for grouping the marks. */ groups: number[]; /** The choice being made, counted from 1 across the whole journey. */ choice: number; /** Every choice made so far: true if history chose the same painting. */ marks: boolean[]; count: number; sound: boolean; hidden: boolean; onCollection(): void; onSound(): void; onSettings(): void }
/** A running head, as in a book: where, when, and how many choices are left. */
export function Hud({ chapter, groups, choice, marks, count, sound, hidden, onCollection, onSound, onSettings }: Props) {
  const of = groups.reduce((n, g) => n + g, 0); let i = 0; const done = marks.length;
  return (
    <div className="hud" data-hidden={hidden || undefined} inert={hidden}>
      <p className="where"><span className="period">{chapter.name}, </span>{chapter.settingYear}</p>
      <div className="progress">
        <p><span aria-hidden>{t.hud.choice(choice, of)}</span><span className="sr">{t.hud.progress(choice, of)}{done ? `. ${t.summary.score(marks.filter(Boolean).length, done)}` : ''}</span></p>
        <span className="ticks" aria-hidden>{groups.map((g, k) => <span key={k}>{Array.from({ length: g }, () => { const n = i++; return <i key={n} data-done={n < done ? (marks[n] ? 'found' : 'other') : undefined} data-here={(n >= done && n === choice - 1) || undefined} />; })}</span>)}</span>
      </div>
      <nav><button type="button" onClick={onCollection}>{t.hud.collection(count)}</button><button type="button" className="sound" aria-pressed={sound} aria-label={sound ? t.hud.soundOff : t.hud.soundOn} onClick={onSound}><span className={sound ? '' : 'off'}>{t.hud.sound}</span></button><button type="button" onClick={onSettings}>{t.hud.settings}</button></nav>
    </div>
  );
}
