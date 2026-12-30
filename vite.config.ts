import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { titleIndex } from './src/game/titles';
import { de } from './src/i18n/de';
import { en, type Strings } from './src/i18n/en';
import { es } from './src/i18n/es';
import { fr } from './src/i18n/fr';
import { it } from './src/i18n/it';
import { ru } from './src/i18n/ru';
import { JOURNEY, resultPage, resultPicture } from './src/utils/result-pages';
const NAME = 'Before They Were Masterpieces';
const ABOUT = 'Merchants along the Seine sell paintings without names or prices. Choose the ones history will remember.';
/** The published address, if it is known. Most services need full addresses in link previews, so set it when building. */
const url = process.env.VITE_PUBLIC_URL?.replace(/\/+$/, '');
const og = (property: string, content: string) => ({ tag: 'meta', attrs: { property, content } }), tw = (name: string, content: string) => ({ tag: 'meta', attrs: { name, content } });
const preview = (site: string, title: string, about: string, picture: string, alt: string, address: string) => [tw('description', about), og('og:type', 'website'), og('og:site_name', site), og('og:title', title), og('og:description', about), og('og:image', picture), og('og:image:width', '1200'), og('og:image:height', '630'), og('og:image:alt', alt), tw('twitter:card', 'summary_large_image'), ...(url ? [og('og:url', `${url}/${address}`)] : [])];
const linkPreview = () => ({ name: 'link-preview', transformIndexHtml: () => [...preview(NAME, NAME, ABOUT, `${url ?? '.'}/og.jpg`, 'A painted view of merchants on the quay across from Notre-Dame', ''), ...(url ? [{ tag: 'link', attrs: { rel: 'canonical', href: `${url}/` } }] : [])] });
/** One small page for every score in every language. Networks read its title and picture; people are taken straight to the game. The step to the game is a script, because a robot that followed an ordinary redirect would show the game instead of the result. */
const resultPages = () => ({ name: 'result-pages', apply: 'build' as const, generateBundle(this: { emitFile(f: { type: 'asset'; fileName: string; source: string }): void }) {
  const text = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  for (const [lang, t] of Object.entries({ en, ru, fr, es, de, it } satisfies Record<string, Strings>)) for (let n = 0; n <= JOURNEY; n++) {
    const title = `${t.share.score(n, JOURNEY)}. ${t.results.titles[titleIndex(n, JOURNEY)]}`; const tags = preview(t.title, title, t.share.invite, `${url ?? '../..'}/${resultPicture(lang, n)}`, `${t.share.score(n, JOURNEY)}. ${t.share.invite}`, resultPage(lang, n));
    this.emitFile({ type: 'asset', fileName: `${resultPage(lang, n)}index.html`, source: `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(`${title} – ${t.title}`)}</title>
${tags.map(({ attrs }) => `<meta ${Object.entries(attrs).map(([k, v]) => `${k}="${text(v!)}"`).join(' ')}>`).join('\n')}
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<style>body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f3ead9; font: 700 20px sans-serif; } a { color: #6b2433; }</style>
<script>location.replace('../../');</script>
</head>
<body><a href="../../">${text(t.title)}</a></body>
</html>
` });
  }
} });
// base './' keeps every asset path relative, so the build runs at a domain root or in any subdirectory.
export default defineConfig({
  base: './',
  plugins: [react(), linkPreview(), resultPages()],
  build: { copyPublicDir: !process.env.NO_PUBLIC, target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
