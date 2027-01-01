// Reiter "Selber drucken": druckbare Teile aus dem Printables-Verzeichnis
const DRUCK = (() => {
  const A = { '': 'Alle', auto: 'Autos', flug: 'Flugzeuge', heli: 'Hubschrauber', drohne: 'Drohnen', boot: 'Boote', rest: 'Ohne Zuordnung' }, X = { q: '', a: '', k: '', sort: '' }; let T = null, lauf = 0, items = [];
  const chip = (t, on, fn) => { const x = btn(t, fn, on ? 'on' : ''); x.setAttribute('aria-pressed', String(on)); return x; }, zahl = n => n.toLocaleString('de-DE');
  const wo = q => { const e = encodeURIComponent(q); return [['Printables', 'https://www.printables.com/search/models?q=' + e], ['MakerWorld', 'https://makerworld.com/en/search/models?keyword=' + e], ['Thingiverse', 'https://www.thingiverse.com/search?type=things&q=' + e], ['Cults', 'https://cults3d.com/en/search?q=' + e], ['Thangs', 'https://thangs.com/search/' + e + '?scope=all'], ['Yeggi', 'https://www.yeggi.com/q/' + e + '/']]; };
  function karte(i) {
    const c = el('article', 'card'), p = link(el('a', 'pic'), i.url), b = el('div', 'in'); p.tabIndex = -1; p.setAttribute('aria-hidden', 'true'); if (/^https:\/\//.test(i.img)) { const m = el('img'); m.loading = 'lazy'; m.alt = ''; m.src = i.img; m.onerror = () => m.remove(); p.append(m); }
    b.append(el('div', 'pr', i.p ? 'Kostenpflichtig' : 'Kostenlos'), link(el('a', 'ti', i.title), i.url), el('div', 'tg')); b.lastChild.append(el('span', '', T.art[i.k] || 'Teil')); if (i.a && !X.a) b.lastChild.append(el('span', '', A[i.a]));
    if (i.lv === 1) b.append(el('div', 'warn', 'Nennt nur die Modellreihe, nicht genau deine Version. Maße prüfen.')); if (T.tipp[i.k]) b.append(el('div', 'mt', T.tipp[i.k]));
    b.append(el('div', 'mt', [zahl(i.w) + ' Downloads', i.m && zahl(i.m) + ' mal nachgebaut', i.r && 'Note ' + String(i.r).replace('.', ',') + ' von 5'].filter(Boolean).join(' · '))); const act = el('div', 'act'); act.append(btn('Druckdatei ansehen', () => open(i.url, '_blank', 'noopener'))); b.append(act); c.append(p, b); return c;
  }
  async function hole(mehr) {
    const n = ++lauf; if (!mehr) { items = []; $('d-sum').textContent = 'Suche läuft …'; $('d-more').hidden = true; }
    try { const r = await (await fetch('api/druck?' + new URLSearchParams({ ...X, from: items.length }))).json(); if (n !== lauf) return; if (r.error) throw 0; if (!r.ges && X.a && !mehr && Object.values(r.bereich || {}).some(Boolean)) { X.a = X.k = ''; return hole(); } T = r; items.push(...r.items); male(); } catch (x) { if (n === lauf) $('d-sum').textContent = 'Das hat nicht geklappt. Bitte versuche es noch einmal.'; }
  }
  function male() {
    const r = T, nm = r.model || X.q; if (r.fehlt) { $('d-sum').textContent = 'Das Verzeichnis der Druckteile wird gerade aufgebaut. Schau in einer halben Stunde noch einmal vorbei.'; return; }
    $('d-a').replaceChildren(...Object.entries(A).filter(([k]) => !k || r.bereich[k] || X.a === k).map(([k, t]) => chip(t + (k ? ' ' + zahl(r.bereich[k] || 0) : ''), X.a === k, () => { X.a = k; X.k = ''; hole(); })));
    const K = Object.keys(r.art).filter(k => r.zahl[k] || X.k === k), g = K.reduce((s, k) => s + (r.zahl[k] || 0), 0); $('d-k').replaceChildren(new Option('Alle Teile (' + zahl(g) + ')', ''), ...K.map(k => new Option(r.art[k] + ' (' + zahl(r.zahl[k] || 0) + ')', k))); $('d-k').value = X.k;
    $('d-sum').textContent = r.ges ? zahl(r.ges) + (r.ges === 1 ? ' Druckteil' : ' Druckteile') + (nm ? ' für „' + nm + '“' : '') + '.' + (r.note ? ' Printables antwortet gerade nicht, gezeigt wird der Stand vom ' + r.stand + '.' : '') : 'Kein Druckteil' + (nm ? ' für „' + nm + '“' : '') + ' gefunden. Versuche nur die Modellreihe oder die anderen Portale.'; if (!r.voll) $('d-sum').textContent += ' Das Verzeichnis wird noch aufgebaut, es kommen weitere Teile dazu.';
    const w = X.q ? r.model || X.q : 'rc ' + ({ auto: 'car', flug: 'plane', heli: 'helicopter', drohne: 'drone', boot: 'boat' }[X.a] || 'parts'); $('d-wo').replaceChildren(el('span', '', 'Auch suchen bei'), ...wo(w).map(([t, u]) => link(el('a', '', t), u)));
    $('d-l').replaceChildren(...items.map(karte)); $('d-more').hidden = items.length >= r.ges;
  }
  const los = q => { if (q != null) { $('d-q').value = q; X.a = ''; } X.q = $('d-q').value.trim(); X.k = ''; hole(); };
  $('d-form').onsubmit = e => { e.preventDefault(); los(); }; $('d-k').onchange = () => { X.k = $('d-k').value; hole(); }; $('d-sort').onchange = () => { X.sort = $('d-sort').value; hole(); }; $('d-more').onclick = () => hole(true);
  return { bereich: a => { X.a = a; X.k = ''; hole(); }, zeig: q => { if (q != null) los(q); else if (!T) { X.a = S.area || ''; hole(); } } };
})();
