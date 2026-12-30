import { CHOICES_PER_CHAPTER } from '../game/playthrough';
/** Every score of a whole journey has its own small page in every language, with its own picture. Links to it show the result in messages and social networks; whoever opens it arrives at the game. vite.config.ts writes the pages, scripts/environment/share-images.mjs draws the pictures. */
export const JOURNEY = 4 * CHOICES_PER_CHAPTER;
export const resultPage = (lang: string, found: number) => `r/${lang}-${found}/`;
export const resultPicture = (lang: string, found: number) => `assets/share/${lang}-${found}.jpg`;
