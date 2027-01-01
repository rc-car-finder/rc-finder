'use strict';
// Modelle ohne hinterlegte Daten: Massstab, Akku und Spannweite aus Angeboten ermitteln, die das ganze Modell oder ein Teil dafuer eindeutig nennen.
// Ermittelte Werte sortieren nie etwas aus. Nur was der Nutzer selbst eintraegt (hand), zaehlt wie hinterlegte Daten.
var LERNEN = (() => {
  const W = MODELLE.gelernt; const laufend = new Set();
  const offen = f => !!f && !MODELLE.facts(f, true).length && !(f.m.v && f.v < 0);   // nichts hinterlegt (bei offener Version erst waehlen lassen)
  function mehrheit(o, min) { const L = Object.entries(o).sort((a, b) => b[1] - a[1]), sum = L.reduce((n, x) => n + x[1], 0); return L.length && L[0][1] >= min && L[0][1] >= sum * .75 ? +L[0][0] : 0; }
  function aus(items, f) {
    const c = { scale: {}, cells: {}, span: {} }, add = (k, v, n) => { c[k][v] = (c[k][v] || 0) + n; }; let n = 0;
    for (const it of items) {
      const j = RC.judge(it, { q: '', area: '', type: '', spec: {} }); if (j.why) continue; const r = MODELLE.fit(it, j, f); if (!r || r.lv !== 0) continue; n++; const ganz = r.g === 'fz';
      if (f.m.a !== 'flug' && f.m.a !== 'heli') { const s = [...new Set((String(it.title).match(/\b1[:\/]\d{1,2}\b/g) || []).map(x => +x.slice(2)))]; if (s.length === 1 && s[0] > 3) add('scale', s[0], ganz ? 3 : 1); }
      if (ganz && j.spec.cells > 1) add('cells', j.spec.cells, 1); if (ganz && f.m.a === 'flug' && j.spec.span) add('span', j.spec.span, 1);
    }
    const o = {}; for (const [k, min] of [['scale', 3], ['cells', 2], ['span', 2]]) { const v = mehrheit(c[k], min); if (v) o[k] = v; } return Object.keys(o).length ? { ...o, n } : null;
  }
  const sichern = () => { const o = {}; for (const g of garage) { const f = MODELLE.find(g), n = f && MODELLE.name(f); if (n && W[n]) o[n] = W[n]; } for (const g in W) if (W[g].hand) o[g] = W[g]; store('gelernt', o); };
  async function hole(nm) {   // sofort aus den gespeicherten Shop-Verzeichnissen, ohne Netz
    const f = MODELLE.find(nm); if (!offen(f) || laufend.has(nm)) return; const alt = W[MODELLE.name(f)]; if (alt && (alt.hand || alt.scale || alt.cells || alt.span)) return;
    laufend.add(nm); try { const r = await (await fetch('api/bestand?q=' + encodeURIComponent(nm))).json(); nimm(f, r.items || []); } catch { } laufend.delete(nm);
  }
  function nimm(f, items) { const nm = MODELLE.name(f), alt = W[nm]; if (alt?.hand) return; const o = aus(items, f); if (o && !(alt && alt.n > o.n)) { W[nm] = o; sichern(); if (cur) render(); } }
  function eintrag(f) {   // Felder zum Selbsteintragen
    const nm = MODELLE.name(f), w = W[nm]?.hand ? W[nm] : {}, b = el('details', 'eig'), r = el('div', 'chips'), F = {};
    const feld = (k, t, L) => { const l = el('label', '', t), s = el('select'); s.append(new Option('Weiß ich nicht', ''), ...L.map(x => new Option(x[1], x[0]))); s.value = w[k] || ''; F[k] = s; l.append(s); r.append(l); };
    b.append(el('summary', '', w.hand ? 'Deine Angaben ändern' : 'Daten selbst eintragen')); if (f.m.a !== 'flug' && f.m.a !== 'heli') feld('scale', 'Maßstab', [5, 6, 7, 8, 10, 12, 14, 16, 18, 24, 28].map(x => [x, '1:' + x])); feld('cells', 'Akku', [1, 2, 3, 4, 6, 8, 12].map(x => [x, x + 'S']));
    r.append(btn('Speichern', () => { const o = { hand: 1 }; for (const k in F) if (F[k].value) o[k] = +F[k].value; if (Object.keys(o).length > 1) W[nm] = o; else delete W[nm]; sichern(); if (cur) { if (cur.fm) for (const it of cur.items.values()) refit(cur, it); render(); } })); b.append(r); return b;
  }
  Object.assign(W, load('gelernt', {}));
  return { offen, aus, hole, nimm, eintrag, alle: () => garage.forEach(hole) };
})();
LERNEN.alle();
