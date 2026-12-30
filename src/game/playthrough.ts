import type { Chapter, PlannedChapter, Round } from './types';
import { pickInt, rng, shuffle } from './random';
export const MIN_SHOWN = 4;
export const MAX_SHOWN = 6;
/** One prepared round per difficulty level, ascending. Rounds from the previous finished journey are avoided when there is a choice. */
export function planPlaythrough(seed: number, chapters: readonly Chapter[], rounds: readonly Round[], previous: readonly string[] = []): PlannedChapter[] {
  const r = rng(seed); const seen = new Set(previous);
  return [...chapters].sort((a, b) => a.order - b.order).map((c) => {
    const own = rounds.filter((x) => x.chapterId === c.id); const levels = [...new Set(own.map((x) => x.level))].sort((a, b) => a - b);
    return { chapterId: c.id, rounds: levels.map((level) => {
      const options = own.filter((x) => x.level === level); const fresh = options.filter((x) => !seen.has(x.id)); const pool = fresh.length ? fresh : options;
      const chosen = pool[pickInt(r, 0, pool.length - 1)]!; const count = pickInt(r, MIN_SHOWN, MAX_SHOWN);
      return { roundId: chosen.id, order: shuffle(r, [chosen.targetId, ...shuffle(r, chosen.alternativeIds).slice(0, count - 1)]) };
    }) };
  });
}
