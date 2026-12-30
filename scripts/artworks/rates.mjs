// Turns every sale price into US dollars with the European Central Bank's reference rates, so that no rate rests on memory.   node scripts/artworks/rates.mjs [--write]
// The rate is the average of the month of the sale, or of the year when only the year is known. Rates start in 1999; an older sale keeps the rate in the file and is reported.
import fs from 'node:fs'; import { cached, p, readJson } from './lib.mjs';
const csv = fs.readFileSync(await cached('rates/ecb-monthly.csv', 'https://data-api.ecb.europa.eu/service/data/EXR/M.USD+GBP+CHF+SEK+DKK+NOK.EUR.SP00.A?format=csvdata&detail=dataonly'), 'utf8').trim().split(/\r?\n/);
const head = csv[0].split(','); const col = (n) => head.indexOf(n); const rate = {}; for (const line of csv.slice(1)) { const c = line.split(','); (rate[c[col('CURRENCY')]] ??= {})[c[col('TIME_PERIOD')]] = +c[col('OBS_VALUE')]; }
/** Units of a currency for one euro in a month, or the mean of a year. */
const perEuro = (cur, date) => { if (cur === 'EUR') return 1; const t = rate[cur]; if (!t) return null; if (date.length >= 7) return t[date.slice(0, 7)] ?? null; const all = Object.entries(t).filter(([k]) => k.startsWith(date)).map(([, v]) => v); return all.length ? all.reduce((a, b) => a + b, 0) / all.length : null; };
const round3 = (v) => { const k = 10 ** (Math.floor(Math.log10(v)) - 2); return Math.round(v / k) * k; }; const dir = p('scripts/artworks/valuations'); let far = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const v = readJson(`${dir}/${f}`); let n = 0;
  for (const e of v.evidence) { if (e.currency === 'USD') continue; const usd = perEuro('USD', e.date), own = perEuro(e.currency, e.date); if (!usd || !own) { console.log(f, e.id, e.date, e.currency, 'no reference rate, keeps', e.rate); continue; } const r = +(usd / own).toPrecision(4), next = round3(e.price * r); if (Math.abs(next / e.usd - 1) > 0.03) { far++; console.log(f, e.id, e.date, e.currency, `${e.rate} → ${r}`, `${e.usd} → ${next}`); } e.rate = r; e.usd = next; n++; }
  if (process.argv.includes('--write')) { const list = (a) => (a.length ? `[\n${a.map((x) => '    ' + JSON.stringify(x)).join(',\n')}\n  ]` : '[]'); fs.writeFileSync(`${dir}/${f}`, `{\n  "evidence": ${list(v.evidence)},\n  "valuations": ${list(v.valuations)},\n  "missing": ${list(v.missing)}\n}\n`); }
  console.log(f, n, 'prices converted');
}
console.log(far, 'differ by more than 3%');
