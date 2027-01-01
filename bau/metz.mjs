// Liest das RC-Sortiment von Modellbau Metz rubrikweise ein -> data/metz/sortiment.json. Aufruf: node bau/metz.mjs [weitere-rubriken.txt]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { SHOPS, parse } from '../shops.mjs';
const B = 'https://www.modellbau-metz.com', D = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'metz'), OUT = path.join(D, 'sortiment.json');
const NO = /plastikmodellbau|airbrush|gutschein|geschenk|fanbekleid|cars-und-details/, txt = s => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), sl = ms => new Promise(r => setTimeout(r, ms));
async function load(u) { for (let i = 0; ; i++) try { const r = await fetch(B + u, { signal: AbortSignal.timeout(40000) }); if (r.status === 404) return ''; if (!r.ok) throw Error('HTTP ' + r.status); return await r.text(); } catch (e) { if (i > 2) throw e; await sl(4000 * (i + 1)); } }
const M = new Map(); for (const m of (await load('/')).matchAll(/<a[^>]*href="(?:https:\/\/www\.modellbau-metz\.com)?\/?((?:modellbau|mline-produkte)\/[^"]*)\/1"[^>]*>([\s\S]*?)<\/a>/g)) if (!NO.test(m[1]) && !M.has(m[1])) M.set(m[1], txt(m[2]));
if (process.argv[2]) for (const u of fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/)) if (u && !M.has(u)) M.set(u, '');
const items = {}, rub = [], Q = [...M], bad = []; let pages = 0; console.log('Rubriken', Q.length);
async function go() {
  for (let q; (q = Q.shift());) { const [u, n] = q; let k = -1, max = 1;
    try { for (let s = 1; s <= max; s++) {
      const h = await load('/' + u + '/' + s); pages++; if (s === 1) max = Math.min(200, +(h.match(/Seite \d+ von (\d+)/) || [])[1] || 0);
      for (const i of parse(h, SHOPS.metz, B + '/')) { if (k < 0) k = rub.push([u, n || txt((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || u.split('/').pop())]) - 1; const id = i.id.split('/').pop(), o = items[id] ||= { t: i.title, p: i.price, i: (i.img || '').split('/').pop(), s: i.stock === null ? null : +i.stock, u: i.id, r: [] }; if (!o.r.includes(k)) o.r.push(k); }
      if (pages % 100 === 0) console.log(pages, 'Seiten', Object.keys(items).length, 'Artikel, offen', Q.length); await sl(150);
    } } catch (e) { bad.push(u); console.log('Fehler', u, e.message); } }
}
await Promise.all([go(), go()]);
const n = Object.keys(items).length, old = fs.existsSync(OUT) ? Object.keys(JSON.parse(fs.readFileSync(OUT)).items).length : 0;
if (n < old * .7) { console.log('Zu wenig gelesen', n, 'statt', old, '- alter Stand bleibt'); process.exit(1); }
fs.writeFileSync(OUT + '.neu', JSON.stringify({ t: Date.now(), rub, items })); fs.renameSync(OUT + '.neu', OUT); console.log('fertig', pages, 'Seiten', rub.length, 'Rubriken', n, 'Artikel, Fehler', bad.length);
