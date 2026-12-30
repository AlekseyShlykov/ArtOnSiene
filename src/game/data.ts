import artworksJson from '../../data/artworks.json';
import roundsJson from '../../data/rounds.json';
import chaptersJson from '../../data/chapters.json';
import sourcesJson from '../../data/sources.json';
import valuationsJson from '../../data/valuations.json';
import environmentsJson from '../../data/environments.json';
import type { Artwork, Chapter, Environment, Institution, Round, Texts, Valuation } from './types';

export const GAME_VERSION = '1.0.0';
export const DATASET_VERSION = artworksJson.version;
const english = { artworks: artworksJson.artworks as unknown as Artwork[], rounds: roundsJson.rounds as unknown as Round[], chapters: chaptersJson.chapters as unknown as Chapter[], institutions: sourcesJson.institutions as Institution[] };
/** In the player's language. `translate` replaces all four, so read them while rendering and do not keep copies. */
export let { artworks, rounds, chapters, institutions } = english;
export const environments = environmentsJson.environments as unknown as Environment[];
const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
let artworkMap = byId(artworks), roundMap = byId(rounds), chapterMap = byId(chapters); const environmentMap = byId(environments);
/** Puts the texts of another language in place of the English ones, or brings the English back. Ids, years for sorting, images and answers stay the same. */
export function translate(x: Texts | null, date: (s: string) => string) {
  artworks = !x ? english.artworks : english.artworks.map((a) => { const own = x.artworks[a.id]; return { ...a, artist: x.artists[a.artistId] ?? a.artist, date: date(a.date), institution: x.institutions[a.institutionId]?.name ?? a.institution, ...(own ? { title: own.title, neutralDescription: own.alt, note: own.note } : {}) }; });
  rounds = !x ? english.rounds : english.rounds.map((r) => ({ ...r, significance: x.rounds[r.id] ?? r.significance }));
  chapters = !x ? english.chapters : english.chapters.map((c) => ({ ...c, ...x.chapters[c.id] }));
  institutions = !x ? english.institutions : english.institutions.map((m) => ({ ...m, ...x.institutions[m.id] }));
  artworkMap = byId(artworks); roundMap = byId(rounds); chapterMap = byId(chapters);
}
const must = <T,>(v: T | undefined, what: string): T => { if (!v) throw new Error(`Unknown ${what}`); return v; };
export const artwork = (id: string) => must(artworkMap.get(id), `artwork ${id}`);
export const round = (id: string) => must(roundMap.get(id), `round ${id}`);
export const chapter = (id: string) => must(chapterMap.get(id), `chapter ${id}`);
export const environment = (id: string) => must(environmentMap.get(id), `environment ${id}`);
const valuationMap = new Map((valuationsJson.valuations as unknown as Valuation[]).map((v) => [v.artworkId, v]));
/** Shown only after the last choice. No entry means that no reliable estimate exists. */
export const valuation = (artworkId: string) => valuationMap.get(artworkId) ?? null;
export const hasArtwork = (id: string) => artworkMap.has(id);
export const hasRound = (id: string) => roundMap.has(id);
/** Chapters that can be played now. The others exist in the data as plans only. */
export const playableChapters = english.chapters.filter((c) => c.status !== 'planned' && c.roundIds.length > 0);
