import artworksJson from '../../data/artworks.json';
import roundsJson from '../../data/rounds.json';
import chaptersJson from '../../data/chapters.json';
import sourcesJson from '../../data/sources.json';
import valuationsJson from '../../data/valuations.json';
import environmentsJson from '../../data/environments.json';
import type { Artwork, Chapter, Environment, Institution, Round, Valuation } from './types';

export const GAME_VERSION = '1.0.0';
export const DATASET_VERSION = artworksJson.version;
export const artworks = artworksJson.artworks as unknown as Artwork[];
export const rounds = roundsJson.rounds as unknown as Round[];
export const chapters = chaptersJson.chapters as unknown as Chapter[];
export const institutions = sourcesJson.institutions as Institution[];
export const environments = environmentsJson.environments as unknown as Environment[];
const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
const artworkMap = byId(artworks), roundMap = byId(rounds), chapterMap = byId(chapters), environmentMap = byId(environments);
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
export const playableChapters = chapters.filter((c) => c.status !== 'planned' && c.roundIds.length > 0);
