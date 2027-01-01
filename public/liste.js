'use strict';
// Suchliste: Ersatzteile, die man noch braucht. Geprueft wird auf Knopfdruck und einmal am Tag beim Oeffnen der Seite.
const LISTE = (() => {
  let L = load('teile', []), run = false, now = '', auto = false; const box = $('m-teile'), key = (m, nr) => m + '|' + nr, find = (m, nr) => L.find(t => key(t.m, t.nr) === key(m, nr));
  const gut = r => [...r.items.values()].filter(i => i.stock !== false).sort((a, z) => (a.price ?? 1e9) - (z.price ?? 1e9));
  const merke = (t, r) => { const G = gut(r), alt = new Set(t.seen || []); t.neu = (t.neu || 0) + (t.last ? G.filter(i => !alt.has(i.key)).length : 0); t.seen = [...new Set([...alt, ...G.map(i => i.key)])].slice(-200); t.da = G.slice(0, 3).map(i => ({ p: i.price ?? null, u: i.url, s: SRC[i.src] })); t.sh = {}; for (const i of G) if (i.shop && i.price > 0 && !t.sh[i.src]) t.sh[i.src] = { p: i.price, u: i.url }; t.zahl = G.length; t.aus = r.items.size - G.length; t.last = Date.now(); };
  const save = () => { store('teile', L); badge(); };
  const badge = () => { const n = L.filter(t => t.neu).length + (typeof WACHT === 'undefined' ? 0 : WACHT.neu()); $('n-merk').textContent = 'Gemerkt' + (n ? ' (' + n + ')' : ''); };
  function knopf(m, nr, n, r, draw) {
    const t = find(m, nr); if (t && !r.run) { merke(t, r); t.neu = 0; save(); }
    const b = btn(t ? 'Auf der Suchliste ✓' : 'Auf die Suchliste', () => { const t = find(m, nr); if (t) L = L.filter(x => x !== t); else { const t = { m, nr, n }; if (!r.run) merke(t, r); L.unshift(t); } save(); draw(); }); b.setAttribute('aria-pressed', String(!!t)); return b;
  }
  function pruefe(t) { return new Promise(ok => { const fm = MODELLE.find(t.m); if (!fm) return ok(); const h = PLAN.hole(fm, t.nr, z => { if (z == null) return; clearTimeout(to); if (z) merke(t, h.r); else t.err = 1; save(); ok(); }), to = setTimeout(() => { h.es.close(); h.r.run = false; t.err = 1; ok(); }, 70000); }); }
  async function alle(W, still) { if (run) return; run = true; auto = !!still; for (const t of W) { if (!L.includes(t)) continue; now = key(t.m, t.nr); delete t.err; zeig(); await pruefe(t); } run = false; now = ''; zeig(); }
  function zeile(t) {
    const r = el('div', 'sv'), d = el('div'), s = el('div'); d.append(el('b', '', t.n || 'Teil ' + t.nr), el('div', 'mt', t.m + ' · ' + t.nr + (t.last ? ' · geprüft ' + new Date(t.last).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : '')));
    if (now === key(t.m, t.nr)) s.append(el('span', 'mt', 'Wird gesucht …')); else if (t.err) s.append(el('span', 'warn', 'Die Prüfung hat nicht geklappt. Versuche es noch einmal.')); else if (!t.last) s.append(el('span', 'mt', 'Noch nicht geprüft')); else if (!t.zahl) s.append(el('span', 'mt', t.aus ? 'Nur ausverkauft gefunden' : 'Zurzeit kein Angebot')); else { s.className = 'da-links'; t.da.forEach(a => s.append(link(el('a', '', (a.p == null ? 'Angebot' : eur(a.p)) + ' bei ' + a.s), a.u))); if (t.zahl > t.da.length) s.append(el('span', 'mt', 'und ' + (t.zahl - t.da.length) + ' weitere')); if (t.neu) s.append(el('b', 'good', 'Neu')); }
    d.append(s); r.append(d, link(el('a', '', 'eBay'), 'https://www.ebay.de/sch/i.html?_nkw=' + encodeURIComponent(t.m.split(' ')[0] + ' ' + t.nr)), btn('Entfernen', () => { L = L.filter(x => x !== t); save(); zeig(); })); return r;
  }
  function korb(T) {   // moeglichst wenige Shops fuer alle Teile: immer den mit den meisten noch fehlenden Teilen, bei Gleichstand den billigeren
    const offen = new Set(T.filter(t => t.sh && Object.keys(t.sh).length)), alle = offen.size, K = [];
    while (offen.size) { let b = null; for (const s of new Set([...offen].flatMap(t => Object.keys(t.sh)))) { const X = [...offen].filter(t => t.sh[s]), g = X.reduce((n, t) => n + t.sh[s].p, 0); if (!b || X.length > b.X.length || X.length === b.X.length && g < b.g) b = { s, X, g }; } K.push(b); b.X.forEach(t => offen.delete(t)); }
    return { K, alle };
  }
  function korbBox() {
    const { K, alle } = korb(L); if (alle < 2 || run) return null; const b = el('section', 'wm'), fehlt = L.length - alle, sum = K.reduce((n, k) => n + k.g, 0); b.append(el('h3', '', 'Zusammen bestellen'));
    b.append(el('p', 'mt', (K.length === 1 ? 'Alle ' + alle + ' Teile bekommst du bei einem Shop' : alle + ' Teile bekommst du bei ' + K.length + ' Shops') + ', zusammen ' + eur(Math.round(sum * 100) / 100) + ' plus Versand.' + (fehlt ? ' Für ' + fehlt + (fehlt === 1 ? ' Teil' : ' Teile') + ' gibt es gerade kein Shop-Angebot.' : '') + ' Bestand und Menge bitte im Shop prüfen.'));
    for (const k of K) { const r = el('div', 'fund'), d = el('div'); d.append(el('b', '', SRC[k.s] + ', ' + k.X.length + (k.X.length === 1 ? ' Teil' : ' Teile'))); for (const t of k.X) { const z = el('div'); z.append(link(el('a', '', (t.n || 'Teil ' + t.nr) + ' (' + t.nr + ')'), t.sh[k.s].u), ' ' + eur(t.sh[k.s].p)); d.append(z); } r.append(el('b', '', eur(Math.round(k.g * 100) / 100)), d); b.append(r); } return b;
  }
  function zeig() {
    const k = el('div', 'da-zeile'), go = btn(run ? 'Prüfung läuft …' : 'Alle jetzt prüfen', () => alle([...L])); go.disabled = run; const c = btn('Liste kopieren', async () => { const txt = 'Suche:\n' + L.map(t => '- ' + t.m + ' ' + t.nr + (t.n ? ' ' + t.n : '')).join('\n'); try { await navigator.clipboard.writeText(txt); c.textContent = 'Kopiert'; } catch { c.textContent = 'Kopieren hat nicht geklappt'; } }); k.append(go, c);
    box.replaceChildren(...(L.length ? [k, ...[korbBox()].filter(Boolean), ...L.map(zeile)] : [el('p', 'mt', 'Öffne die Explosionszeichnung zu deinem Modell, tippe ein Teil an und wähle „Auf die Suchliste“. Einmal am Tag prüfen wir beim Öffnen der Seite, ob es Angebote gibt.')])); badge();
  }
  $('n-merk').addEventListener('click', () => { zeig(); if (L.some(t => t.neu)) setTimeout(() => { L.forEach(t => t.neu = 0); save(); }, 4000); });
  zeig(); setTimeout(() => { const W = L.filter(t => !t.last || Date.now() - t.last > 72e6).slice(0, 15); if (W.length) alle(W, true); }, 6000);
  return { knopf, badge, korb, alle: () => alle([...L]), zeig, get list() { return L; } };
})();
