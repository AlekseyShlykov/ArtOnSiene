/** The rules every estimate must follow. `ids` are the works that need one. Returns a list of problems. */
export function validateValuations(v, ids) {
  const bad = []; const ok = (x, m) => { if (!x) bad.push(m); }; const ev = new Map();
  for (const e of v.evidence) {
    ok(!ev.has(e.id), `${e.id}: id used twice`); ev.set(e.id, e); ok(/^https:\/\//.test(e.url ?? '') && !/christies\.com/.test(e.url), `${e.id}: a public page that states the price`); ok(e.artist && e.title && e.house && e.details, `${e.id}: artist, title, house and details`); ok(/^(19|20)\d\d(-\d\d(-\d\d)?)?$/.test(e.date ?? ''), `${e.id}: date`);
    ok(e.price > 0 && /^[A-Z]{3}$/.test(e.currency ?? '') && e.usd > 0, `${e.id}: price, currency and usd`); ok(['included', 'hammer', 'unknown'].includes(e.premium), `${e.id}: premium`); ok(['read', 'summary'].includes(e.access), `${e.id}: access`);
    if (e.currency === 'USD') ok(e.price === e.usd, `${e.id}: usd must equal price`); else ok(e.rate > 0 && Math.abs((e.price * e.rate) / e.usd - 1) < 0.03, `${e.id}: price × rate must give usd`);
  }
  const seen = new Set(), used = new Set(); const want = new Set(ids);
  for (const x of v.valuations) {
    ok(want.has(x.artworkId), `${x.artworkId}: not a painting in the game`); ok(!seen.has(x.artworkId), `${x.artworkId}: listed twice`); seen.add(x.artworkId); ok(x.low >= 500 && x.high >= 2 * x.low && x.high <= 6 * x.low, `${x.artworkId}: ${x.low}–${x.high} is not a broad range (2 to 6 times)`); ok(['same-work', 'comparable-works'].includes(x.basis), `${x.artworkId}: basis`); ok(x.note, `${x.artworkId}: note`);
    ok(x.evidenceIds?.length > 0 && x.evidenceIds.every((i) => ev.has(i)), `${x.artworkId}: evidence`); for (const i of x.evidenceIds ?? []) used.add(i);
  }
  for (const m of v.missing) { ok(want.has(m.artworkId), `${m.artworkId}: not a painting in the game`); ok(!seen.has(m.artworkId), `${m.artworkId}: listed twice`); seen.add(m.artworkId); ok(m.reason, `${m.artworkId}: reason`); }
  for (const i of want) ok(seen.has(i), `${i}: neither an estimate nor a reason`); for (const i of ev.keys()) ok(used.has(i), `${i}: sale not used`); return bad;
}
