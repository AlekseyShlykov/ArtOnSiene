import { en, type Strings } from './en';
/** Add a language by writing a file with the same shape and listing it here. */
const languages: Record<string, Strings> = { en };
export const t: Strings = languages.en!;
