// Shared helpers: cached, rate-limited, resumable museum requests.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const p = (...a) => path.join(ROOT, ...a);
export const CACHE = p('.cache/museum');
export const readJson = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);
export const writeJson = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };
export const sha = (s, n = 10) => createHash('sha256').update(s).digest('hex').slice(0, n);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HEADERS = { 'User-Agent': 'art-research-script/0.1', 'AIC-User-Agent': 'art-research-script/0.1' };
const GAP = { 'www.artic.edu': 1500, 'api.artic.edu': 1200, 'api.nga.gov': 1200, 'commons.wikimedia.org': 3000, 'upload.wikimedia.org': 4000, default: 1200 };
const last = {};
// One request at a time per host, spaced out. A refusal (403) is final: it is reported, never worked around.
export async function polite(url, tries = 3) {
  const host = new URL(url).host; const gap = GAP[host] ?? GAP.default;
  for (let i = 0; i < tries; i++) {
    const wait = (last[host] ?? 0) + gap - Date.now(); if (wait > 0) await sleep(wait); last[host] = Date.now();
    let res; try { res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(90000) }); } catch (e) { if (i === tries - 1) throw e; await sleep(2000 * 2 ** i); continue; }
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status === 429 || res.status >= 500) { const ra = Number(res.headers.get('retry-after')) || 5 * 2 ** i; if (i === tries - 1) throw new Error(`${res.status} ${url}`); await sleep(ra * 1000); continue; }
    throw new Error(`${res.status} ${url}`);
  }
}
export async function cached(file, url) { const f = path.join(CACHE, file); if (fs.existsSync(f) && fs.statSync(f).size > 0) return f; fs.mkdirSync(path.dirname(f), { recursive: true }); const b = await polite(url); fs.writeFileSync(f + '.part', b); fs.renameSync(f + '.part', f); return f; }
// Streaming CSV reader (RFC 4180) that keeps only wanted rows.
export async function csvRows(file, keep) {
  const out = []; let head = null, row = [], cell = '', q = false, prevQ = false; const push = () => { row.push(cell); cell = ''; }; const end = () => { push(); if (!head) head = row; else { const o = {}; head.forEach((h, i) => (o[h] = row[i])); if (keep(o)) out.push(o); } row = []; };
  for await (const chunk of fs.createReadStream(file, 'utf8')) for (const c of chunk) { if (q) { if (prevQ) { prevQ = false; if (c === '"') { cell += '"'; continue; } q = false; } else if (c === '"') { prevQ = true; continue; } else { cell += c; continue; } } if (c === '"') q = true; else if (c === ',') push(); else if (c === '\n') end(); else if (c !== '\r') cell += c; }
  if (cell || row.length) end(); return out;
}
