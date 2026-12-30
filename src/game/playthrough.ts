import type { Chapter, PlannedChapter, Round } from './types';
import { pickInt, rng, shuffle } from './random';
export const MIN_SHOWN = 4;
export const MAX_SHOWN = 6;
/** Choices in each period, from 1 to 5. The counter, the score, the walk and the results all follow from the plan. */
export const CHOICES_PER_CHAPTER = 3;
/** The five difficulty levels are shared out among the choices, so a journey always gets harder and every prepared round can still turn up. Rounds from the previous finished journey are avoided when there is a choice. */
export function planPlaythrough(seed: number, chapters: readonly Chapter[], rounds: readonly Round[], previous: readonly string[] = [], choices = CHOICES_PER_CHAPTER): PlannedChapter[] {
  const r = rng(seed); const seen = new Set(previous);
  return [...chapters].sort((a, b) => a.order - b.order).map((c) => {
    const own = rounds.filter((x) => x.chapterId === c.id); const levels = [...new Set(own.map((x) => x.level))].sort((a, b) => a - b); const n = Math.min(choices, levels.length);
    return { chapterId: c.id, rounds: Array.from({ length: n }, (_, i) => {
      const band = levels.filter((_, k) => Math.floor(((k + 0.5) * n) / levels.length) === i); const options = own.filter((x) => band.includes(x.level)); const fresh = options.filter((x) => !seen.has(x.id)); const pool = fresh.length ? fresh : options;
      const chosen = pool[pickInt(r, 0, pool.length - 1)]!; const count = pickInt(r, MIN_SHOWN, MAX_SHOWN);
      return { roundId: chosen.id, order: shuffle(r, [chosen.targetId, ...shuffle(r, chosen.alternativeIds).slice(0, count - 1)]) };
    }) };
  });
}
