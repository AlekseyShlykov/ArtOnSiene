import { useEffect, useRef } from 'react';
import type { Chapter } from '../game/types';
import { t } from '../i18n';
/** Three sentences: what the period is known for, and why it matters. */
export function ChapterIntro({ chapter, onWalk }: { chapter: Chapter; onWalk(): void }) {
  const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus({ preventScroll: true }), []);
  return (
    <main className="page below intro"><div className="page-in">
      <div><h2 ref={h} tabIndex={-1}>{chapter.name}</h2><p className="place">{t.intro.place(chapter.settingYear)}</p></div>
      <div className="prose large">{chapter.introduction?.map((p) => <p key={p}>{p}</p>)}</div>
      <div className="actions"><button type="button" className="primary" onClick={onWalk}>{t.intro.walk}</button></div>
    </div></main>
  );
}
