// world-of-heli.de: die Suche laeuft dort nur im Browser, darum eigenes Verzeichnis aus den Rubrikseiten (bau/woh.mjs); Rubriken werden nachgeladen, wenn sie aelter als ein Tag sind
import fs from 'fs'; import { hol as netz } from './netz.mjs'; import { N, finde, UA } from './livehobby.mjs';
export const H = 'https://www.world-of-heli.de/'; const F = new URL('./data/woh/sortiment.json', import.meta.url), DAY = 864e5, tag = t => new Date(t).toLocaleDateString('de-DE');
const dec = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[Řř](?= ?\d)/g, 'Ø').replace(/\s+/g, ' ').trim();
export function seite(h) {
  h = h.replace(/\s+/g, ' '); const items = h.split('SMShop.createProduct();').slice(1).map(b => {
    const m = b.match(/^ ?SMProduct\.set\("[^"]*",\d+,\d+,\w+,([\d.]+),/), u = (b.match(/SMOMAbsoluteRootURL \+ "\/([^"]+\.html)"/) || [])[1], t = dec((b.match(/class="pl-name"[^>]*>(.*?)<\/h4>/) || [])[1]); if (!m || !u || !t) return null;
    const l = dec((b.match(/delivtime-\d+"><figure title="([^"]*)"/) || [])[1]), im = (b.match(/<img src="(?:\.\.\/)*(media\/images\/[^"]+)"/) || [])[1];
    return { u, t: t.slice(0, 180), a: dec((b.match(/Art\.Nr\.:<\/td><td[^>]*>(.*?)<\/td>/) || [])[1]), d: dec((b.match(/class="pl-desc"[^>]*>(.*?)<\/div>/) || [])[1]).slice(0, 160), p: +m[1] || null, i: im || '', l, s: /^(?:lagernd|kleine menge)/i.test(l) ? 1 : /nicht (?:mehr )?lieferbar|zulauf|ausverkauft/i.test(l) ? 0 : 2 };
  }).filter(Boolean);
  return { items, n: Math.max(1, ...[...h.matchAll(/data-page="(\d+)"/g)].map(m => +m[1])) };
}
const hol = async u => { const r = await netz(u, 20000, 500, { headers: { 'user-agent': UA } }); if (!r.ok) throw new Error('HTTP ' + r.status); return new TextDecoder('windows-1250').decode(await r.arrayBuffer()); }, warte = ms => new Promise(r => setTimeout(r, ms));
export async function rubrik(c, pause = 300) { const a = seite(await hol(H + c + 'index.html')), L = a.items; for (let s = 1; s < a.n && s < 12; s++) { await warte(pause); L.push(...seite(await hol(H + c + 'index-' + s + '.html')).items); } return L; }
// "heli-ersatzteile/ersatzteile-align/t-rex-700/" -> "Align T-Rex 700"; reine Nummernbereiche sagen nichts ueber das Modell
export const modell = c => { const S = c.split('/').filter(Boolean); if (!/^(?:heli-ersatzteile|lynx|tuning)$/.test(S[0]) || /discontinued|merchandising|zubehoer|werkzeug/.test(c)) return ''; const M = S.slice(1).map(s => s === 'e-flite-blade' ? 'blade' : s.replace(/^(?:ersatzteile|tuning)-/, '').replace(/^\d{4}-?\d*.*|^\d{3}-1000$/, '')).filter(Boolean); return M.join(' ').replace(/[-_]+/g, ' ').replace(/\bt rex\b/g, 't-rex').replace(/(^|[ -])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Sab|Msh|Raw|Cfx|Dfc)\b/g, m => m.toUpperCase()).replace(/\bT-Rex Trex\b/, 'T-Rex').replace(/\b(\w+) \1\b/g, '$1').trim(); };
let D = null; const busy = new Set(), prep = i => { const A = [...new Set(i.c.map(modell))]; i.m = A.filter(m => /\d|[a-z] /i.test(m)); i.n = N([i.t, i.a, ...A].join(' ')); i.k = i.a.toUpperCase().replace(/[^A-Z0-9]/g, ''); return i; };
export function load(d) { if (d || !D) try { D = d || JSON.parse(fs.readFileSync(F, 'utf8')); for (const k in D.items) prep(D.items[k]); } catch (x) { if (x.code !== 'ENOENT') console.error('woh', x.message); } return D; }
// Rubrik des Shops, die zur Suche passt (Titel nennt das Modell oft nicht)
const rubr = (i, q) => { const Z = N(q).trim().split(' ').filter(w => /\d/.test(w)); return Z.length ? i.m.find(m => Z.every(z => N(m).includes(' ' + z + ' '))) : undefined; };
const out = q => i => ({ id: i.a || i.u, url: H + i.u, title: i.t + (i.a ? ' (' + i.a + ')' : ''), price: i.p, img: i.i ? H + i.i : undefined, stock: i.s === 2 ? null : !!i.s, rub: rubr(i, q), desc: [i.m.length ? 'Laut Shop für ' + i.m.slice(0, 4).join(', ') : '', i.d === i.t ? '' : i.d, i.s === 2 && i.l ? 'Lieferzeit ' + i.l : i.l === 'kleine Menge' ? 'nur noch kleine Menge' : ''].filter(Boolean).join('. '), alt: tag(Math.min(...i.c.map(c => D.rub[c]?.t || D.t))) });
export const local = q => load() ? finde(Object.values(D.items), q).map(out(q)) : [];
export function merge(d, c, L) { for (const k in d.items) { const i = d.items[k]; if (i.c.includes(c)) { i.c = i.c.filter(x => x !== c); if (!i.c.length) delete d.items[k]; } } for (const i of L) { const o = d.items[i.u]; d.items[i.u] = { ...i, c: [...new Set([...(o?.c || []), c])] }; } d.rub[c] = { n: L.length, t: Date.now() }; }
let wr = null; const save = () => { clearTimeout(wr); wr = setTimeout(() => { fs.writeFileSync(new URL(F + '.neu'), JSON.stringify(D, (k, v) => k === 'n' && typeof v === 'string' || k === 'k' || k === 'm' ? undefined : v)); fs.renameSync(new URL(F + '.neu'), F); }, 2000); };
export async function fresh(q, emit) {   // die zwei Rubriken mit den meisten Treffern, wenn aelter als ein Tag
  if (!load()) return; const Z = {}; for (const i of finde(Object.values(D.items), q)) for (const c of i.c) Z[c] = (Z[c] || 0) + 1;
  const C = Object.keys(Z).sort((a, b) => Z[b] - Z[a]).slice(0, 2).filter(c => Date.now() - (D.rub[c]?.t || 0) > DAY && !busy.has(c)); if (!C.length) return; let neu = 0;
  for (const c of C) { busy.add(c); try { const L = await rubrik(c); if (L.length >= (D.rub[c]?.n || 0) / 2) { merge(D, c, L); for (const i of L) prep(D.items[i.u]); neu++; } } finally { busy.delete(c); } } if (neu) { save(); emit(local(q)); }
}
