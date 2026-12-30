export interface ImageRef { src: string; w: number; h: number }
export interface Artwork {
  id: string; artistId: string; artist: string; artistBirth: number; artistDeath: number;
  title: string; originalTitle: string | null; titleEn: string | null; date: string; yearBegin: number; yearEnd: number;
  chapterId: string; movement: string; genre: string; medium: string; dimensions: string | null;
  institutionId: string; institution: string; museumObjectId: string; objectUrl: string; imageUrl: string; creditLine: string;
  images: { s: ImageRef; m: ImageRef; l: ImageRef };
  rights: { underlyingWork: string; reproductionLicence: string; licenceEvidenceUrl: string; recordEvidence: string; verifiedOn: string; jurisdictionNotes: string; attribution: string };
  neutralDescription: string; note: string; valuationId: string | null;
}
export interface Round { id: string; chapterId: string; level: number; theme: string; targetId: string; alternativeIds: string[]; significance: string; sourceIds: string[] }
export interface Chapter { id: string; order: number; name: string; dateRange: [number, number]; settingYear: number; environmentId: string; soundscapeId: string; routeId: string; status: 'prototype' | 'planned' | 'final'; introduction: string[] | null; roundIds: string[] }
export interface Institution { id: string; name: string; collectionUrl: string; policyUrl: string; policy: string; attribution: string; repository?: string }
export type Rect = [number, number, number, number];
export interface Stop { still: string; idle: string; walk?: string; mid?: string; here: Rect | null; next: Rect | null }
export interface Framing { width: number; height: number; stops: Stop[] }
export interface Environment { id: string; chapterId: string; year: number; merchantsRendered: number; walkMs: number; footfallsMs: number[][]; framings: { wide: Framing; tall: Framing } }

export interface PlannedRound { roundId: string; order: string[] }
export interface PlannedChapter { chapterId: string; rounds: PlannedRound[] }
/** walking = between stop `round` and stop `round + 1`; merchant/choosing/reveal = standing at stop `round + 1`. */
export type Phase = 'intro' | 'walking' | 'merchant' | 'choosing' | 'reveal' | 'summary';
export interface Save {
  v: 1; id: string; gameVersion: string; datasetVersion: string; seed: number; chapters: PlannedChapter[];
  chapter: number; round: number; phase: Phase; picks: Record<string, string>;
  startedAt: number; chapterStartedAt: number | null; completedAt: number | null; sent: string[];
}
