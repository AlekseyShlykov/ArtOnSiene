import { DATASET_VERSION, GAME_VERSION, playableChapters, round as roundById, rounds } from './data';
import { planPlaythrough } from './playthrough';
import type { PlannedRound, Save } from './types';

export type Action = { type: 'begin-walk'; at: number } | { type: 'arrive' } | { type: 'take-home'; artworkId: string } | { type: 'continue'; at: number } | { type: 'next-chapter' } | { type: 'mark-sent'; key: string };

export function newSave(seed: number, id: string, at: number, previous: readonly string[] = []): Save {
  return { v: 2, id, gameVersion: GAME_VERSION, datasetVersion: DATASET_VERSION, seed, chapters: planPlaythrough(seed, playableChapters, rounds, previous), chapter: 0, round: 0, phase: 'intro', picks: {}, startedAt: at, chapterStartedAt: null, completedAt: null, sent: [] };
}
export const currentChapter = (s: Save) => s.chapters[s.chapter]!;
export const currentRound = (s: Save): PlannedRound => currentChapter(s).rounds[s.round]!;
/** Which stop on the route the player is standing at (0 = the start of the walk). A finished period returns to the start, where the next one takes over the same view. */
export const stopIndex = (s: Save) => (s.phase === 'intro' || s.phase === 'summary' ? 0 : s.phase === 'walking' ? s.round : s.phase === 'results' ? currentChapter(s).rounds.length : s.round + 1);
/** All choices of the journey, across every period. */
export const totalChoices = (s: Save) => s.chapters.reduce((n, c) => n + c.rounds.length, 0);
/** The choice the player is facing, or has just made, counted from 1. */
export const choiceNumber = (s: Save) => s.chapters.slice(0, s.chapter).reduce((n, c) => n + c.rounds.length, 0) + s.round + 1;
/** Score and collection are always derived from the picks, so neither can be counted twice. */
export const isTarget = (roundId: string, artworkId: string) => roundById(roundId).targetId === artworkId;
export interface Entry { roundId: string; chapterId: string; artworkId: string; recognised: boolean }
export const collection = (s: Save): Entry[] => s.chapters.flatMap((c) => c.rounds.flatMap((r) => { const a = s.picks[r.roundId]; return a ? [{ roundId: r.roundId, chapterId: c.chapterId, artworkId: a, recognised: isTarget(r.roundId, a) }] : []; }));
export const score = (s: Save) => collection(s).filter((e) => e.recognised).length;

export function reduce(s: Save, a: Action): Save {
  switch (a.type) {
    case 'begin-walk': return s.phase === 'intro' ? { ...s, phase: 'walking', round: 0, chapterStartedAt: s.chapterStartedAt ?? a.at } : s;
    case 'arrive': return s.phase === 'walking' ? { ...s, phase: 'choosing' } : s;
    case 'take-home': { const r = currentRound(s); if (s.phase !== 'choosing' || !r.order.includes(a.artworkId) || s.picks[r.roundId]) return s; return { ...s, phase: 'reveal', picks: { ...s.picks, [r.roundId]: a.artworkId } }; }
    case 'continue': {
      if (s.phase !== 'reveal') return s;
      if (s.round + 1 < currentChapter(s).rounds.length) return { ...s, phase: 'walking', round: s.round + 1 };
      return s.chapter + 1 < s.chapters.length ? { ...s, phase: 'summary' } : { ...s, phase: 'results', completedAt: s.completedAt ?? a.at };
    }
    case 'next-chapter': return s.phase === 'summary' && s.chapter + 1 < s.chapters.length ? { ...s, phase: 'intro', chapter: s.chapter + 1, round: 0, chapterStartedAt: null } : s;
    case 'mark-sent': return s.sent.includes(a.key) ? s : { ...s, sent: [...s.sent, a.key] };
  }
}
