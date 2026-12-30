import { useEffect, useRef } from 'react';
import type { Chapter } from '../game/types';
import { t } from '../i18n';
export function ChapterIntro({ chapter, onWalk }: { chapter: Chapter; onWalk(): void }) {
  const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus({ preventScroll: true }), []);
  return (
    <main className="page intro"><div className="page-in">
      <h2 ref={h} tabIndex={-1}>{chapter.name}</h2>
      <p className="subtitle">{t.intro.place(chapter.settingYear)}</p>
      <div className="prose large"><p>{chapter.introduction?.join(' ')}</p></div>
      <div className="actions"><button type="button" className="primary" onClick={onWalk}>{t.intro.walk}</button></div>
    </div></main>
  );
}
