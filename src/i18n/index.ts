import { translate } from '../game/data';
import type { Texts } from '../game/types';
import { en, type Strings } from './en';
/** Every language under its own name, so that a player finds it from any other. */
export const LANGUAGES = { en: 'English', ru: 'Русский', fr: 'Français', es: 'Español', de: 'Deutsch', it: 'Italiano' } as const;
export type Lang = keyof typeof LANGUAGES;
export const isLang = (x: unknown): x is Lang => typeof x === 'string' && Object.hasOwn(LANGUAGES, x);
/** Add a language by writing the two files, then listing it above, here and in scripts/i18n/rules.mjs. Only the language in use is downloaded. */
const packs: Record<Exclude<Lang, 'en'>, () => Promise<[Strings, Texts]>> = {
  ru: async () => [(await import('./ru')).ru, (await import('./texts/ru.json')).default],
  fr: async () => [(await import('./fr')).fr, (await import('./texts/fr.json')).default],
  es: async () => [(await import('./es')).es, (await import('./texts/es.json')).default],
  de: async () => [(await import('./de')).de, (await import('./texts/de.json')).default],
  it: async () => [(await import('./it')).it, (await import('./texts/it.json')).default],
};
/** The strings and the language in use. Both change in `setLanguage`, so read them while rendering. */
export let t: Strings = en;
export let lang: Lang = 'en';
/** "c. 1870", "mid 1830s" and "c. 1908–10, reworked in 1912", as another language writes them. */
export const localDate = (s: string, d: Strings['date']): string => {
  const again = /^(.+), reworked in (\d+)$/.exec(s); if (again) return d.reworked(localDate(again[1]!, d), again[2]!);
  const mid = /^mid (\d+)s$/.exec(s); if (mid) return d.mid(mid[1]!); return s.startsWith('c. ') ? d.circa(s.slice(3)) : s;
};
let turn = 0;
/** Loads a language and switches to it. False if it could not be loaded, or if another one was chosen in the meantime. */
export async function setLanguage(code: Lang): Promise<boolean> {
  const mine = ++turn; let strings = en, texts: Texts | null = null;
  if (code !== 'en') try { [strings, texts] = await packs[code](); } catch { return false; }
  if (mine !== turn) return false;
  t = strings; lang = code; translate(texts, (s) => localDate(s, strings.date));
  if (typeof document !== 'undefined') { document.documentElement.lang = code; document.title = t.title; }
  return true;
}
/** The first language of the browser that the game knows. It is read here and sent nowhere. */
export const browserLanguage = (): Lang => navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find(isLang) ?? 'en';
