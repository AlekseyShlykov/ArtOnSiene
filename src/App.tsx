import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { isRemote, setConsent, track } from './analytics';
import type { EventMap, EventName } from './analytics/events';
import { soundscape } from './audio/soundscape';
import { Hud } from './components/Hud';
import { Inspector } from './components/Inspector';
import { Settings } from './components/Settings';
import { Share } from './components/Share';
import { Confirm, Consent, Privacy } from './components/Small';
import { Stage } from './environment/Stage';
import { artwork, chapter as chapterById, DATASET_VERSION, environment, GAME_VERSION, playableChapters, round as roundById } from './game/data';
import { CHOICES_PER_CHAPTER } from './game/playthrough';
import { newSeed } from './game/random';
import { results } from './game/results';
import { choiceNumber, collection, currentChapter, currentRound, newSave, reduce, score, stopIndex, type Action } from './game/state';
import { clearSave, loadPrefs, loadSave, previousRounds, rememberRounds, writePrefs, writeSave, type Prefs } from './game/storage';
import type { Artwork, Save } from './game/types';
import { usePageHidden, usePresence, useSystemReducedMotion, useViewport } from './hooks';
import { lang, setLanguage, t, type Lang } from './i18n';
import { ChapterIntro } from './screens/ChapterIntro';
import { Choosing } from './screens/Choosing';
import { Collection } from './screens/Collection';
import { Credits } from './screens/Credits';
import { Opening } from './screens/Opening';
import { Results } from './screens/Results';
import { Reveal } from './screens/Reveal';
import { Summary } from './screens/Summary';
import { asset } from './utils/asset';

type Overlay = null | 'collection' | 'credits' | 'settings' | 'privacy' | 'confirm' | 'share';
type Inspect = { from: 'choose' | 'reveal' | 'collection'; arts: Artwork[]; index: number };
type Act = Action | { type: 'load'; save: Save | null };
const root = (s: Save | null, a: Act): Save | null => (a.type === 'load' ? a.save : s ? reduce(s, a) : s);
const LEAVE_MS = 460;
let viewed = false;
/** With data saving on, the walk is told with still pictures: about a tenth of the traffic. */
const savesData = Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

export function App() {
  const first = useMemo(loadSave, []); const [save, dispatch] = useReducer(root, first.status === 'ok' ? first.save : null); const [damaged, setDamaged] = useState(first.status === 'damaged');
  const [playing, setPlaying] = useState(false); const [overlay, setOverlay] = useState<Overlay>(null); const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [selected, setSelected] = useState<string | null>(null); const [inspect, setInspect] = useState<Inspect | null>(null); const chooseAt = useRef(0); const walkMs = useRef(0);
  const system = useSystemReducedMotion(); const reduced = prefs.motion === 'reduced' || (prefs.motion === 'system' && system); const hidden = usePageHidden();
  const latest = useRef(save); latest.current = save;

  useEffect(() => { if (save) writeSave(save); }, [save]);
  useEffect(() => { writePrefs(prefs); soundscape.set(prefs.sound, prefs.volume); setConsent(prefs.analytics === 'granted'); }, [prefs]);
  useEffect(() => soundscape.setHidden(hidden), [hidden]);
  useEffect(() => { if (!viewed) { viewed = true; track('game_viewed', {}); } }, []);

  /** Sent at most once per journey, even across reloads and rerenders. */
  const once = useCallback(<N extends EventName>(key: string, name: N, props: EventMap[N]) => { const s = latest.current; if (!s || s.sent.includes(key)) return; latest.current = reduce(s, { type: 'mark-sent', key }); dispatch({ type: 'mark-sent', key }); track(name, props); }, []);

  const phase = playing && save ? save.phase : null; const ch = save ? currentChapter(save) : null; const chapter = chapterById(ch?.chapterId ?? playableChapters[0]!.id); const env = environment(chapter.environmentId);
  const plan = save && ch ? currentRound(save) : null; const round = plan ? roundById(plan.roundId) : null; const items = useMemo<Artwork[]>(() => (plan ? plan.order.map(artwork) : []), [plan, lang]);
  const entries = useMemo(() => (save ? collection(save) : []), [save]); const lastRound = Boolean(save && ch && save.round + 1 >= ch.rounds.length), nextChapter = save?.chapters[save.chapter + 1];

  const sheet = phase === 'choosing' || phase === 'reveal'; const sheetMounted = usePresence(sheet, LEAVE_MS); const lastSheet = useRef<ReactNode>(null);
  const page = phase === null || phase === 'intro' || phase === 'summary' || phase === 'results'; const pageMounted = usePresence(page, LEAVE_MS); const lastPage = useRef<ReactNode>(null);
  const walking = phase === 'walking' && !sheetMounted && !pageMounted; // first return to the quay, then move
  const stop = playing && save ? stopIndex(save) : 0;

  useEffect(() => { // look ahead: load the next stall's paintings during the walk
    if (phase !== 'walking') return; const small = window.innerWidth < 700; const imgs = items.map((a) => { const i = new Image(); i.decoding = 'async'; i.src = asset((small ? a.images.s : a.images.m).src); return i; }); return () => imgs.forEach((i) => { i.onload = null; });
  }, [phase, items]);
  useEffect(() => { // the next period takes over the same view, so its first picture must be ready
    if (phase !== 'summary' || !nextChapter) return; const e = environment(chapterById(nextChapter.chapterId).environmentId); const i = new Image(); i.src = asset(e.framings[window.innerWidth / window.innerHeight < 0.95 ? 'tall' : 'wide'].stops[0]!.still);
  }, [phase, nextChapter]);
  useEffect(() => soundscape.setYear(chapter.settingYear), [chapter]);
  useEffect(() => { setSelected(null); setInspect(null); }, [plan?.roundId, phase]);
  useEffect(() => { // one place where progress turns into events
    if (!save || !ch || !round || !plan || !playing) return; const c = chapter.id, pos = save.round + 1; const base = { chapter_id: c, round_id: round.id, round_position: pos, difficulty_level: round.level };
    if (phase === 'intro') once(`intro:${c}`, 'chapter_intro_viewed', { chapter_id: c });
    if (phase === 'choosing') { chooseAt.current = performance.now(); soundscape.near(1); once(`merchant:${round.id}`, 'merchant_approached', base); once(`round:${round.id}`, 'round_viewed', { ...base, displayed_artwork_ids: plan.order, displayed_artwork_order: plan.order.map((_, i) => i + 1), target_artwork_id: round.targetId, artwork_count: plan.order.length }); }
    if (phase === 'summary' || phase === 'results') {
      const own = entries.filter((e) => e.chapterId === c); once(`chapter:${c}`, 'chapter_completed', { chapter_id: c, chapter_score: own.filter((e) => e.recognised).length, chapter_duration_ms: Date.now() - (save.chapterStartedAt ?? save.startedAt) });
      if (save.completedAt) { rememberRounds(save); const r = results(save, entries); once('game', 'game_completed', { total_score: score(save), chapter_scores: Object.fromEntries(save.chapters.map((x) => [x.chapterId, entries.filter((e) => e.chapterId === x.chapterId && e.recognised).length])), total_duration_ms: save.completedAt - save.startedAt, valuation_coverage: r.valued / r.of, game_version: GAME_VERSION, dataset_version: DATASET_VERSION }); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, plan?.roundId, playing]);

  const begin = () => {
    soundscape.unlock(); const previous = previousRounds(); const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''); clearSave(); const s = newSave(newSeed(), id, Date.now(), previous); latest.current = s; dispatch({ type: 'load', save: s }); setDamaged(false); setOverlay(null); setPlaying(true);
    track('game_started', { game_version: GAME_VERSION, dataset_version: DATASET_VERSION, session_id: id, new_or_returning_player: previous.length || first.status !== 'none' ? 'returning' : 'new' });
  };
  const resume = () => { soundscape.unlock(); setPlaying(true); if (save) track('game_resumed', { chapter_id: chapter.id, round_position: save.round + 1 }); };
  const restart = () => { if (save) track('game_restarted', { chapter_id: chapter.id, round_position: save.round + 1 }); begin(); };
  const take = () => {
    if (!round || !plan || !selected || phase !== 'choosing') return; const hit = selected === round.targetId; const c = chapter.id;
    once(`selected:${round.id}`, 'artwork_selected', { chapter_id: c, round_id: round.id, selected_artwork_id: selected, target_artwork_id: round.targetId, selected_artwork_position: plan.order.indexOf(selected) + 1, is_target: hit, difficulty_level: round.level, artwork_count: plan.order.length, decision_duration_ms: Math.round(performance.now() - chooseAt.current) });
    once(`completed:${round.id}`, 'round_completed', { chapter_id: c, round_id: round.id, round_position: save!.round + 1, difficulty_level: round.level, is_target: hit, cumulative_score: score(save!) + (hit ? 1 : 0) });
    setInspect(null); dispatch({ type: 'take-home', artworkId: selected });
  };
  const fromCollection = (arts: Artwork[], index: number) => setInspect({ from: 'collection', arts, index });
  const openCollection = () => { setOverlay('collection'); track('collection_opened', { collection_size: entries.length, game_completed: Boolean(save?.completedAt) }); };
  const setPref = (p: Partial<Prefs>) => { soundscape.unlock(); if (p.sound !== undefined && p.sound !== prefs.sound) track('sound_toggled', { enabled: p.sound }); if (p.motion !== undefined) { const now = p.motion === 'reduced' || (p.motion === 'system' && system); if (now !== reduced) track('reduced_motion_toggled', { enabled: now }); } setPrefs((x) => ({ ...x, ...p })); };

  const changeLanguage = async (l: Lang) => { if (await setLanguage(l)) setPref({ language: l }); };

  if (sheet && round && plan) lastSheet.current = phase === 'choosing'
    ? <Choosing key={round.id} items={items} selected={selected} onSelect={setSelected} onInspect={(index) => { setSelected(items[index]!.id); setInspect({ from: 'choose', arts: items, index }); }} onTake={take} />
    : <Reveal key={round.id} round={round} items={items} pickId={save!.picks[round.id]!} next={!lastRound ? 'stall' : nextChapter ? 'summary' : 'results'} onInspect={(index) => setInspect({ from: 'reveal', arts: items, index })} onContinue={() => dispatch({ type: 'continue', at: Date.now() })} />;
  if (page) lastPage.current = phase === null
    ? <Opening hasSave={Boolean(save)} damaged={damaged} onBegin={begin} onResume={resume} onRestart={() => setOverlay('confirm')} onLanguage={changeLanguage} onCredits={() => setOverlay('credits')} onPrivacy={() => setOverlay('privacy')} />
    : phase === 'intro' ? <ChapterIntro chapter={chapter} onWalk={() => { once(`start:${chapter.id}`, 'chapter_started', { chapter_id: chapter.id, selected_round_ids: ch!.rounds.map((r) => r.roundId) }); dispatch({ type: 'begin-walk', at: Date.now() }); }} />
    : phase === 'summary' && nextChapter ? <Summary chapter={chapter} next={chapterById(nextChapter.chapterId)} entries={entries.filter((e) => e.chapterId === chapter.id)} onInspect={fromCollection} onNext={() => dispatch({ type: 'next-chapter' })} />
    : <Results save={save!} entries={entries} onInspect={fromCollection} onShare={() => setOverlay('share')} onRestart={() => setOverlay('confirm')} onCredits={() => setOverlay('credits')} />;
  // Keep Notre-Dame in the part of the view that a page or a sheet leaves open.
  const vp = useViewport(); const narrow = vp.w / vp.h <= 0.95 || (vp.w <= 760 && vp.h > 520); /* the same rule as in main.css */ const [pageH, setPageH] = useState(0);
  useLayoutEffect(() => { const el = document.querySelector<HTMLElement>('.page'); if (!page || !el) return; const read = () => setPageH(el.offsetHeight); read(); const o = new ResizeObserver(read); o.observe(el); return () => o.disconnect(); }, [page, phase]);
  const strip = document.querySelector<HTMLElement>('.sheet')?.offsetTop ?? vp.h * 0.15; const open = sheet ? strip + 48 : page && narrow ? vp.h - pageH : vp.h * 2; const tilt = sheet || (page && narrow) ? Math.max(0, vp.h * (narrow ? 0.47 : 0.5) - open / 2) : 0;

  return (
    <div className="app" data-phase={phase ?? 'opening'}>
      <Stage env={env} stop={stop} last={ch?.rounds.length ?? CHOICES_PER_CHAPTER} walking={walking} reduced={reduced || savesData} tilt={tilt} paused={sheet || phase === 'results' || overlay === 'collection' || overlay === 'credits'}
        onWalkStart={(steps) => { walkMs.current = Date.now(); soundscape.walk(steps); once(`walk:${round!.id}`, 'walk_started', { chapter_id: chapter.id, origin_merchant_position: stop, destination_merchant_position: stop + 1 }); }}
        onArrive={(ms) => { once(`walked:${round!.id}`, 'walk_completed', { chapter_id: chapter.id, destination_merchant_position: stop + 1, transition_duration_ms: ms, reduced_motion_enabled: reduced }); dispatch({ type: 'arrive' }); }} />
      {playing && save ? <Hud chapter={chapter} groups={save.chapters.map((c) => c.rounds.length)} choice={choiceNumber(save)} done={entries.length} count={entries.length} sound={prefs.sound} hidden={phase === 'results'} onCollection={openCollection} onSound={() => setPref({ sound: !prefs.sound })} onSettings={() => setOverlay('settings')} /> : null}
      {pageMounted ? <div className="page-wrap" data-leaving={!page || undefined} inert={!page}>{lastPage.current}</div> : null}
      {sheetMounted ? <main className="sheet" data-leaving={!sheet || undefined} inert={!sheet}>{lastSheet.current}</main> : null}
      {isRemote() && prefs.analytics === 'unset' ? <Consent onAnswer={(yes) => setPref({ analytics: yes ? 'granted' : 'denied' })} /> : null}
      {overlay === 'collection' ? <Collection entries={entries} priced={Boolean(save?.completedAt)} onInspect={fromCollection} onClose={() => setOverlay(null)} /> : null}
      {overlay === 'share' && save ? <Share save={save} entries={entries} onClose={() => setOverlay(null)} /> : null}
      {overlay === 'credits' ? <Credits onClose={() => setOverlay(null)} /> : null}
      {overlay === 'privacy' ? <Privacy onClose={() => setOverlay(null)} /> : null}
      {overlay === 'confirm' ? <Confirm count={entries.length} onYes={restart} onNo={() => setOverlay(null)} /> : null}
      {overlay === 'settings' ? <Settings prefs={prefs} inGame={playing} onPrefs={setPref} onLanguage={changeLanguage} onRestart={() => setOverlay('confirm')} onOpening={() => { setOverlay(null); setPlaying(false); }} onCredits={() => setOverlay('credits')} onPrivacy={() => setOverlay('privacy')} onClose={() => setOverlay(null)} /> : null}
      {inspect && inspect.arts[inspect.index] ? <Inspector items={inspect.arts} index={inspect.index} identified={inspect.from !== 'choose'} closeLabel={inspect.from === 'collection' ? t.inspect.closeCollection : t.inspect.close}
        onIndex={(index) => { setInspect({ ...inspect, index }); if (inspect.from === 'choose') setSelected(inspect.arts[index]!.id); }} onClose={() => setInspect(null)} action={inspect.from === 'choose' ? { label: t.choose.take, onClick: take } : undefined}
        onSeen={(a, i, ms) => { if (ms < 150) return; if (inspect.from === 'collection') { const e = entries.find((x) => x.artworkId === a.id); if (e) track('collection_artwork_viewed', { artwork_id: a.id, chapter_id: e.chapterId, is_target: e.recognised }); } else track('artwork_inspected', { chapter_id: chapter.id, round_id: round!.id, artwork_id: a.id, artwork_position: i + 1, inspection_duration_ms: ms }); }} /> : null}
    </div>
  );
}
