import { isLang, type Lang } from '../i18n';
import { hasArtwork, hasRound, round } from './data';
import { MAX_SHOWN, MIN_SHOWN } from './playthrough';
import type { Phase, Save } from './types';
const KEY = 'before-they-were-masterpieces';
export const SAVE_KEY = `${KEY}.save`, PREFS_KEY = `${KEY}.prefs`, PREVIOUS_KEY = `${KEY}.previous`;
const PHASES: Phase[] = ['intro', 'walking', 'choosing', 'reveal', 'summary', 'results'];
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
/** Private windows and blocked storage must not stop the game: fall back to memory. */
const memory = (): Store => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
let store: Store | null = null;
export const storage = (): Store => { if (store) return store; try { const k = `${KEY}.test`; localStorage.setItem(k, '1'); localStorage.removeItem(k); store = localStorage; } catch { store = memory(); } return store; };
export const useStore = (s: Store | null) => { store = s; };
const write = (k: string, v: unknown) => { try { storage().setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isInt = (x: unknown): x is number => Number.isInteger(x);

/** Returns the save only if every part of it still makes sense with the current dataset. */
export function validSave(x: unknown): Save | null {
  if (!isObj(x) || x.v !== 2 || typeof x.id !== 'string' || !isInt(x.seed) || !isInt(x.chapter) || !isInt(x.round) || !PHASES.includes(x.phase as Phase) || !Array.isArray(x.chapters) || !isObj(x.picks) || !Array.isArray(x.sent) || typeof x.startedAt !== 'number') return null;
  const s = x as unknown as Save; const orders = new Map<string, string[]>();
  for (const c of s.chapters) { if (!isObj(c) || !Array.isArray(c.rounds) || !c.rounds.length) return null; for (const r of c.rounds) { if (!isObj(r) || !hasRound(r.roundId) || orders.has(r.roundId) || !Array.isArray(r.order)) return null; const d = round(r.roundId); const own = new Set([d.targetId, ...d.alternativeIds]); if (d.chapterId !== c.chapterId || r.order.length < MIN_SHOWN || r.order.length > MAX_SHOWN || new Set(r.order).size !== r.order.length || !r.order.includes(d.targetId) || !r.order.every((a) => hasArtwork(a) && own.has(a))) return null; orders.set(r.roundId, r.order); } }
  const c = s.chapters[s.chapter]; if (!c || !c.rounds[s.round]) return null;
  const lastRound = s.round === c.rounds.length - 1, lastChapter = s.chapter === s.chapters.length - 1; if ((s.phase === 'summary' && (!lastRound || lastChapter)) || (s.phase === 'results' && !(lastRound && lastChapter))) return null;
  for (const [r, a] of Object.entries(s.picks)) if (!orders.get(r)?.includes(a)) return null;
  // Every earlier round must have a pick, the current one only after the choice, and later rounds none.
  const flat = s.chapters.flatMap((q, ci) => q.rounds.map((r, ri) => ({ id: r.roundId, before: ci < s.chapter || (ci === s.chapter && (ri < s.round || (ri === s.round && (s.phase === 'reveal' || s.phase === 'summary' || s.phase === 'results')))) }))); if (flat.some((r) => r.before !== r.id in s.picks)) return null;
  return s;
}
export type Loaded = { status: 'none' } | { status: 'ok'; save: Save } | { status: 'damaged' };
export function loadSave(): Loaded { const raw = storage().getItem(SAVE_KEY); if (raw === null) return { status: 'none' }; try { const x: unknown = JSON.parse(raw); if (isObj(x) && x.v === 1) return { status: 'none' }; /* a journey through the prototype */ const s = validSave(x); if (s) return { status: 'ok', save: s }; } catch { /* fall through */ } return { status: 'damaged' }; }
export const writeSave = (s: Save) => write(SAVE_KEY, s);
export const clearSave = () => { try { storage().removeItem(SAVE_KEY); } catch { /* nothing to clear */ } };
export const previousRounds = (): string[] => { try { const x: unknown = JSON.parse(storage().getItem(PREVIOUS_KEY) ?? '[]'); return Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []; } catch { return []; } };
export const rememberRounds = (s: Save) => write(PREVIOUS_KEY, s.chapters.flatMap((c) => c.rounds.map((r) => r.roundId)));

export type MotionPref = 'system' | 'full' | 'reduced';
export interface Prefs { sound: boolean; volume: number; motion: MotionPref; analytics: 'unset' | 'granted' | 'denied'; /** Null until the player chooses: then the browser's language decides. */ language: Lang | null }
export const DEFAULT_PREFS: Prefs = { sound: true, volume: 0.6, motion: 'system', analytics: 'unset', language: null };
export function loadPrefs(): Prefs { try { const x: unknown = JSON.parse(storage().getItem(PREFS_KEY) ?? 'null'); if (!isObj(x)) return DEFAULT_PREFS; return { sound: typeof x.sound === 'boolean' ? x.sound : DEFAULT_PREFS.sound, volume: typeof x.volume === 'number' && x.volume >= 0 && x.volume <= 1 ? x.volume : DEFAULT_PREFS.volume, motion: ['system', 'full', 'reduced'].includes(x.motion as string) ? (x.motion as MotionPref) : 'system', analytics: ['granted', 'denied'].includes(x.analytics as string) ? (x.analytics as Prefs['analytics']) : 'unset', language: isLang(x.language) ? x.language : null }; } catch { return DEFAULT_PREFS; } }
export const writePrefs = (p: Prefs) => write(PREFS_KEY, p);
