// Draws public/og.jpg, the picture that links to the game show in messages and social networks. It uses our own scenery only, so it gives no answer away.
import fs from 'node:fs'; import { chromium } from '@playwright/test'; import sharp from 'sharp';
const ROOT = new URL('../../', import.meta.url).pathname; const b64 = (f) => fs.readFileSync(ROOT + f).toString('base64');
const html = `<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${b64('node_modules/@fontsource/pt-sans/files/pt-sans-latin-700-normal.woff2')})}
body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:480px 1fr;background:#ede4d0;color:#2a2622;font-family:P}
h1{align-self:center;margin:0;padding:0 0 0 56px;font-size:62px;line-height:1.08;letter-spacing:-.01em}
div{background:url(data:image/webp;base64,${b64('public/assets/environments/impressionism/wide-stop2.webp')}) 42% 70%/auto 760px;border-left:1px solid #b9ad97}</style><h1>Before<br>They Were<br>Masterpieces</h1><div></div>`;
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await sharp(await p.screenshot()).jpeg({ quality: 86, mozjpeg: true }).toFile(ROOT + 'public/og.jpg'); await b.close(); console.log('public/og.jpg', (fs.statSync(ROOT + 'public/og.jpg').size / 1e3).toFixed(0) + ' KB');
