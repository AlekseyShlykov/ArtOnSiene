import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
const NAME = 'Before They Were Masterpieces';
const ABOUT = 'Merchants along the Seine sell paintings without names or prices. Choose the ones history will remember.';
/** Link previews. Most services need full addresses, so set VITE_PUBLIC_URL to the published address when building. */
const linkPreview = () => ({ name: 'link-preview', transformIndexHtml: () => {
  const url = process.env.VITE_PUBLIC_URL?.replace(/\/+$/, ''); const og = (property: string, content: string) => ({ tag: 'meta', attrs: { property, content } }), tw = (name: string, content: string) => ({ tag: 'meta', attrs: { name, content } }); const picture = `${url ?? '.'}/og.jpg`;
  return [tw('description', ABOUT), og('og:type', 'website'), og('og:site_name', NAME), og('og:title', NAME), og('og:description', ABOUT), og('og:image', picture), og('og:image:width', '1200'), og('og:image:height', '630'), og('og:image:alt', 'A painted view of merchants on the quay across from Notre-Dame'), tw('twitter:card', 'summary_large_image'), ...(url ? [og('og:url', `${url}/`), { tag: 'link', attrs: { rel: 'canonical', href: `${url}/` } }] : [])];
} });
// base './' keeps every asset path relative, so the build runs at a domain root or in any subdirectory.
export default defineConfig({
  base: './',
  plugins: [react(), linkPreview()],
  build: { copyPublicDir: !process.env.NO_PUBLIC, target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
