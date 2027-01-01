// live-hobby.de: Suche nur im eigenen Verzeichnis (bau/livehobby.mjs); Herstellerseite wird nachgeladen, wenn sie aelter als ein Tag ist
import fs from 'fs'; import { hol as netz } from './netz.mjs';
export const H = 'https://www.live-hobby.de/', UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36';
const dec = s => String(s || '').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export function seite(h) {
  return h.replace(/\s+/g, ' ').split('<div class="product col-').slice(1).map(b => {
    const g = r => dec((b.match(r) || [])[1]), u = g(/<a href="https:\/\/www\.live-hobby\.de\/([^"?]+\.html)/), t = g(/<div class="title">(.*?)<\/div>/); if (!u || !t) return null;
    const pr = b.match(/<div class="prices">(.*?)<\/div>/)?.[1] || '', p = pr.match(/<strong>[^\d]*([\d.]+,\d{2})/) || pr.match(/([\d.]+,\d{2}) ?€/), st = b.match(/<div class="stockblock">(.*?)<\/div>/)?.[1] || '';
    return { u, t: t.slice(0, 180), a: g(/<div class="artnr">Art\. (.*?)<\/div>/), g: g(/<div class="baugruppe">(.*?)<\/div>/), d: g(/<div class="description">(.*?)<\/div>/).replace(/<[^>]*>/g, ' ').slice(0, 200), p: p ? +p[1].replace(/\./g, '').replace(',', '.') : null, i: (b.match(/generated\/product\/([^"]+)"/) || [])[1] || '', s: /class="green"|sofort lieferbar/i.test(st) ? 1 : /class="red"|nicht (?:auf lager|lieferbar)|ausverkauft/i.test(st) ? 0 : 2 };
  }).filter(Boolean);
}

const F = new URL('./data/livehobby/sortiment.json', import.meta.url), DAY = 864e5, tag = t => new Date(t).toLocaleDateString('de-DE'); let D = null; const busy = new Set();
export const N = s => ' ' + String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/omp ?hobby/g, 'omp omphobby').replace(/t-rex/g, 'trex').replace(/[^a-z0-9.]+/g, ' ').trim() + ' ', J = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
const prep = i => { i.n = N(i.t + ' ' + i.a); i.k = J(i.a); return i; };
export function load(d) { if (d || !D) try { D = d || JSON.parse(fs.readFileSync(F, 'utf8')); for (const k in D.items) prep(D.items[k]); } catch (x) { if (x.code !== 'ENOENT') console.error('livehobby', x.message); } return D; }
export const nummer = s => { const m = String(s).match(/^SPH0000(\d\d)$/i); return m && +m[1] >= 1 && +m[1] <= 67 ? 'GT0000' + m[1] : s; };   // GooSky: Anleitung nennt SPH, Handel GT (1 bis 67 am Namen verglichen)
const out = i => ({ id: i.a || i.u, url: H + i.u, title: i.t + (i.a ? ' (' + i.a + ')' : ''), price: i.p, img: i.i ? H + 'out/pictures/generated/product/' + i.i : undefined, stock: i.s === 2 ? null : !!i.s, desc: i.d, alt: tag(D.marken[i.b]?.t || D.t) });
export const local = q => load() ? finde(Object.values(D.items), q).map(out) : [];
export function finde(V, q) {   // auch fuer world-of-heli.de
  const W = N(q).trim().split(' ').filter(Boolean), K = q.split(/\s+/).map(w => J(nummer(w))).filter(w => /\d{4}/.test(w));
  if (K.length) return V.filter(i => K.some(k => i.k === k || i.k.startsWith(k) && !/\d/.test(i.k[k.length])));
  const w = W.filter(x => !/^(?:rc|heli|hubschrauber|v\d|pro|sport|max|ultra|smart|ersatzteile?|fuer)$/.test(x) && (x.length > 1 || /\d/.test(x))); if (!w.length) return [];
  const gross = / (?:max|ultra) /.test(N(q)), nurGross = i => !gross && w.some(x => /\d/.test(x) && i.n.includes(' ' + x + ' ') && !new RegExp(' ' + x.replace(/\./g, '\\.') + ' (?!max |ultra )').test(i.n));   // S2 MAX ist kein S2
  return V.filter(i => w.every(x => i.n.includes(' ' + x + ' ') || x.length > 4 && !/\d/.test(x) && i.n.includes(x)) && !nurGross(i)).slice(0, 1200);
}
let wr = null; const save = () => { clearTimeout(wr); wr = setTimeout(() => { fs.writeFileSync(new URL(F + '.neu'), JSON.stringify(D, (k, v) => k === 'n' || k === 'k' ? undefined : v)); fs.renameSync(new URL(F + '.neu'), F); }, 2000); };
const hol = async u => { const r = await netz(u, 20000, 500, { headers: { 'user-agent': UA } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); };
export async function marke(b) { const u = H + 'Nach-Hersteller/' + b + '/', L = seite(await hol(u)); for (let s = 2; L.length === (s - 1) * 999 && s < 5; s++) L.push(...seite(await hol(u + s + '/'))); return L; }
export async function fresh(q, emit) {   // Herstellerseite aelter als ein Tag: neu holen
  if (!load()) return; const n = N(q).replace(/ omp /, ' omphobby '), b = Object.keys(D.marken).find(b => n.includes(' ' + N(b).trim().split(' ').pop() + ' ')); if (!b || Date.now() - D.marken[b].t < DAY || busy.has(b)) return; busy.add(b);
  try { const L = await marke(b); if (L.length < D.marken[b].n / 2) return; for (const k in D.items) if (D.items[k].b === b) delete D.items[k]; for (const i of L) D.items[i.u.split('/').pop()] = prep({ ...i, b }); D.marken[b] = { n: L.length, t: Date.now() }; save(); emit(local(q)); } finally { busy.delete(b); }
}
