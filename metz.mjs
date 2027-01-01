// Sortiment von Modellbau Metz (data/metz/sortiment.json, erzeugt von bau/metz.mjs): Modellrubriken und Titelsuche, Rubriken werden beim Suchen aufgefrischt
import fs from 'node:fs'; import { hol } from './netz.mjs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { SHOPS, parse } from './shops.mjs';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'metz', 'sortiment.json'), B = 'https://www.modellbau-metz.com', DAY = 864e5, rq = createRequire(import.meta.url), RC = globalThis.RC ||= rq('./public/rc.js'), MODELLE = rq('./public/modelle.js');
let D = null, R = [], busy = new Set();
const N = s => RC.norm(s).replace(/[^a-z0-9.]+/g, ' ').trim();
export function load(d) {
  if (d) D = d; else if (!D && fs.existsSync(F)) try { D = JSON.parse(fs.readFileSync(F, 'utf8')); } catch (x) { console.error('metz', x.message); } if (!D) return null;
  D.rt ||= {}; for (const id in D.items) D.items[id].n ||= N(D.items[id].t);
  R = D.rub.map(([u, n], k) => { const p = u.split('/'); if (!/^autoersatzteile|^tuningteile-nach-modell/.test(p[1]) || !p[3]) return null; n = D.rub[k][1] = n.replace(/&quot;/g, '"').replace(/&amp;/g, '&'); const mm = +(n.match(/1:(\d+)/) || [])[1] || 0, grom = /^grom /i.test(n) ? 'grom ' : '', core = n.replace(/\b1[:\/]\d{1,2}\b/g, ' ').replace(/^grom /i, '').replace(/\([^)]*\)/g, ' '); const b = N(p[2].replace(/-/g, ' ')).replace(/^team /, '').replace(/ (?:rc|mali)$/, '');
    return { k, zu: p[1] !== 'autoersatzteile--und-tuningteile', n, b, mm, nrs: n.match(/\b\d{5}\b/g) || [], alt: core.split(/\s*\/\s*|,|\bund\b|\s-\s/).map(a => N(a).replace(/\b(?:serie|s\.|ersatzteile|tuningteile|modelle|etc\.?|alte vers\.?)(?= |$)/g, ' ').replace(/\s+/g, ' ').trim()).filter(a => a.length > 1 && !/^\d{1,2}$/.test(a) && a !== b).map(a => grom + a) }; }).filter(Boolean);
  return D;
}
// Haupt- und Zusatzrubriken (eigene Tuningteile des Shops) getrennt werten, sonst verdraengt eine kleine Zusatzrubrik die grosse
export const rubs = q => [...rub1(q, R.filter(r => !r.zu)), ...rub1(q, R.filter(r => r.zu))];
function rub1(q, R) {   // Rubriken zum Modell: laengster passender Name gewinnt
  const f = MODELLE.find(q); if (!f || f.m.a && f.m.a !== 'auto') return []; const d = MODELLE.data(f), nm = [MODELLE.name(f), q].map(N), ch = (d.chs || []).map(N), J = s => s.replace(/ /g, ''); let best = 0, hit = [];
  if (d.mz && d.scale !== 8 && d.scale && R.length && R[0].zu) return [];   // die Zusatzrubriken nennen dort nur die grossen 1:8er
  if (d.mz && R.length && !R[0].zu) { hit = R.filter(r => r.b === 'corally' && d.mz.test(r.n)); if (hit.length) return hit; }
  for (const r of R) { if (!nm.some(x => (' ' + x + ' ').includes(' ' + r.b + ' ')) && d.brand !== r.b) continue; const sc = r.mm > 12 && !new RegExp('\\b1 ?[:/]? ?' + r.mm + '\\b').test(q) && d.scale !== r.mm ? 30 : 0; if (r.nrs.some(x => q.includes(x))) { best = 999; hit = [r]; break; }
    for (const a of r.alt) { const own = nm.some(x => { const y = x.replace(new RegExp('^(?:team )?' + r.b + ' '), ''); return y === a || y.startsWith(a + ' ') || J(y) === J(a); }), near = !own && nm.some(x => { const y = J(x.replace(new RegExp('^(?:team )?' + r.b + ' '), '')); return y.length > 2 && J(a).startsWith(y) && !/^\d(?!\.0$)/.test(J(a).slice(y.length)) || y.length > 4 && J(a).endsWith(y) && !/^(?:mini|grom|micro)/.test(a); }), l = own ? 100 + a.length - sc : near ? 60 - sc : ch.some(c => J(c) === J(a)) ? 50 : 0; if (l > best) { best = l; hit = [r]; } else if (l && l === best && !hit.includes(r)) hit.push(r); } }
  return hit;
}
const out = (o, name) => ({ id: o.u, url: B + o.u, title: o.t, price: o.p, img: o.i ? B + '/img_big/' + o.i : undefined, stock: o.s === null ? null : !!o.s, desc: '', rub: name });
const day = t => new Date(t).toLocaleDateString('de-DE');
export function local(q, model) {
  if (!load()) return []; const w = N(q).split(' ').filter(x => x.length > 1 && !/^(?:rc|fuer)$/.test(x)), H = model ? rubs(q) : [], f = model && MODELLE.find(q), d = f && MODELLE.data(f), a = [];
  for (const id in D.items) { const o = D.items[id], r = H.find(h => o.r.includes(h.k)); if (r) a.push({ ...out(o, r.n), alt: day(D.rt[r.k] || D.t) }); else if (d && d.re ? d.re.test(o.n) : w.length && w.every(x => o.n.includes(x))) a.push({ ...out(o), alt: day(D.t) }); }
  return a.slice(0, 2500);
}
let wr = null; const save = () => { clearTimeout(wr); wr = setTimeout(() => { fs.writeFileSync(F + '.neu', JSON.stringify(D, (k, v) => k === 'n' ? undefined : v)); fs.renameSync(F + '.neu', F); }, 2000); };
export async function fresh(q, emit, gone) {   // Rubrik aelter als ein Tag: Seiten live nachladen
  if (!load()) return; for (const h of rubs(q).slice(0, 2)) { if (Date.now() - (D.rt[h.k] || D.t) < DAY || busy.has(h.k)) continue; busy.add(h.k);
    try { const seen = new Set(); let max = 1, s = 1;
      for (; s <= max && !gone(); s++) { const r = await hol(B + '/' + D.rub[h.k][0] + '/' + s, 10000); if (!r.ok) throw Error('HTTP ' + r.status); const t = await r.text(), L = parse(t, SHOPS.metz, B + '/'); if (s === 1) max = Math.min(60, +(t.match(/Seite \d+ von (\d+)/) || [])[1] || 0);
        emit(L.map(i => { const id = i.id.split('/').pop(), o = D.items[id] ||= { r: [] }; Object.assign(o, { t: i.title, n: N(i.title), p: i.price, i: (i.img || '').split('/').pop(), s: i.stock === null ? null : +i.stock, u: i.id }); if (!o.r.includes(h.k)) o.r.push(h.k); seen.add(id); return out(o, h.n); })); }
      if (s > max && seen.size) { for (const id in D.items) { const o = D.items[id]; if (o.r.includes(h.k) && !seen.has(id)) { o.r = o.r.filter(k => k !== h.k); if (!o.r.length) delete D.items[id]; } } D.rt[h.k] = Date.now(); } save();
    } finally { busy.delete(h.k); } }
}
