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
const GAP = { 'www.artic.edu': 1500, 'api.artic.edu': 1200, 'api.nga.gov': 1200, 'wikimedia.org': 6000, default: 1200 };
/** Waits for this host's next free moment. The queue is shared by every script that is running, so two scripts together are as slow as one. */
async function turn(host, gap) {
  const dir = path.join(CACHE, '.turn'); fs.mkdirSync(dir, { recursive: true }); const stamp = path.join(dir, host), lock = stamp + '.lock';
  for (;;) { try { fs.mkdirSync(lock); break; } catch { try { if (Date.now() - fs.statSync(lock).mtimeMs > 20000) fs.rmdirSync(lock); } catch { /* someone else was faster */ } await sleep(40 + Math.random() * 60); } }
  let at; try { at = Math.max(Date.now(), (Number(fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8')) || 0) + gap); fs.writeFileSync(stamp, String(at)); } finally { fs.rmdirSync(lock); } if (at > Date.now()) await sleep(at - Date.now());
}
// One request at a time per host, spaced out. A refusal (403) is final: it is reported, never worked around.
export async function polite(url, tries = 3) {
  const host = new URL(url).host.replace(/^(upload|thumb|commons)\.wikimedia\.org$/, 'wikimedia.org'); /* one queue: a pause asked by one of their servers holds for all */ const gap = GAP[host] ?? GAP.default;
  for (let i = 0; i < tries; i++) {
    await turn(host, gap);
    let res; try { res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(90000) }); } catch (e) { if (i === tries - 1) throw e; await sleep(2000 * 2 ** i); continue; }
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status === 429 || res.status >= 500) { const ra = Number(res.headers.get('retry-after')) || 5 * 2 ** i; if (i === tries - 1) throw new Error(`${res.status} ${url}`); console.error(`${host} asks us to wait ${ra} s (${res.status})`); fs.writeFileSync(path.join(CACHE, '.turn', host), String(Date.now() + ra * 1000)); await sleep(ra * 1000); continue; } // every script waits, not only this one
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
