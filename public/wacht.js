'use strict';
// Beobachtet "Meine Modelle": alle sechs Stunden, solange die Seite offen ist, und beim Oeffnen. Nur gebrauchte Anzeigen, Shops nicht.
const WACHT = (() => {
  const W = load('wacht', {}), PAUSE = 216e5, box = $('m-wacht'), VOLL = Object.keys(USED); let run = '';
  const save = () => { store('wacht', W); LISTE.badge(); }, neu = () => garage.reduce((s, m) => s + (W[m]?.L || []).filter(i => i.neu).length, 0);
  function nimm(w, items, ok) {   // Ergebnis einer Pruefung uebernehmen; beim ersten Mal ist nichts "neu"
    const erst = !w.last, P = w.seen ||= {}, L = [], alt = Object.fromEntries((w.L || []).map(i => [i.k, i]));
    for (const it of items) { const o = alt[it.key], war = P[it.key], r = { k: it.key, t: it.title, u: it.url, p: it.price ?? null, s: it.src, o: [it.ort, it.km != null && it.km + ' km'].filter(Boolean).join(', '), g: it.fit.g, lv: it.fit.lv, d: it.fit.def, ab: o?.ab || Date.now() };
      if (o?.neu || !erst && war === undefined) r.neu = 1; const v = o?.vor ?? war; if (r.p && typeof v === 'number' && v > r.p) { r.vor = v; if (typeof war === 'number' && war > r.p) r.neu = 1; } P[it.key] = r.p; L.push(r); }
    const da = new Set(L.map(i => i.k)); if (!ok) for (const k in alt) if (!da.has(k)) L.push(alt[k]);   // Portal ausgefallen: alte Anzeigen behalten
    w.L = L.sort((a, z) => !!z.neu - !!a.neu || (z.g === 'fz') - (a.g === 'fz') || a.lv - z.lv || z.ab - a.ab).slice(0, 60); const K = Object.keys(P); if (K.length > 600) for (const k of K.slice(0, K.length - 600)) if (!da.has(k)) delete P[k]; w.last = Date.now(); w.err = ok ? 0 : 1; return w;
  }
  function pruefe(m) { return new Promise(fertig => {
    const fm = MODELLE.find(m); if (!fm) return fertig(); const a = fm.m.a || '', M = new Map(), bad = new Set(), o = { q: '', area: '', type: '', spec: {}, broken: true }, src = VOLL.filter(i => !(S.off || []).includes(i));
    const E = new EventSource('api/search?' + new URLSearchParams({ q: RC.query({ q: m, type: '', area: a, spec: {} }), shopq: '', area: a, plz: $('plz').value, km: '', min: '', max: '', ship: 1, known: 1, model: '', src: src.join() }) + MODELLE.queries(fm, '').slice(0, 2).map(x => '&x=' + encodeURIComponent(x)).join(''));
    const end = ok => { clearTimeout(to); E.close(); const w = W[m] ||= {}; if (M.size || ok) nimm(w, [...M.values()], ok && !bad.size); else w.err = 2, w.last ||= 0, w.try = Date.now(); if (!garage.includes(m)) delete W[m]; save(); fertig(); }, to = setTimeout(() => end(false), 75000);
    E.onmessage = e => { const d = JSON.parse(e.data); if (d.error || d.blocked) bad.add(d.src); for (const it of d.items || []) { if (!/^https:\/\//.test(it.url || '')) continue; it.src = d.src; it.key = d.src + ':' + it.id; if (M.has(it.key)) continue; const j = RC.judge(it, o); if (j.why) continue; it.fit = MODELLE.passt(it, j, fm); if (it.fit && it.fit.lv < 2) M.set(it.key, it); } };
    E.addEventListener('done', () => end(true)); E.onerror = () => end(false);
  }); }
  async function los(alle) { if (run) return; for (const m of [...garage]) { const w = W[m]; if (!alle && w && Date.now() - Math.max(w.last || 0, w.try || 0) < PAUSE) continue; if (!garage.includes(m)) continue; run = m; zeig(); await pruefe(m); run = ''; zeig(); } for (const m in W) if (!garage.includes(m)) delete W[m]; save(); }
  function zeile(i) {
    const r = el('div', 'fund'), a = link(el('a', '', i.t), i.u), x = el('div', 'mt', [SRC[i.s], i.o, i.g === 'fz' ? i.d ? 'Ganzes Modell, defekt' : 'Ganzes Modell' : '', i.lv ? 'bitte prüfen, ob es passt' : ''].filter(Boolean).join(' · ')), p = el('b', '', i.p == null ? 'Preis offen' : eur(i.p)); const d = el('div'); d.append(a, x); if (i.vor) d.append(el('div', 'good', 'Billiger geworden, vorher ' + eur(i.vor))); r.append(p, d); if (i.neu && !i.vor) r.append(el('b', 'good', 'Neu')); return r;
  }
  function zeig() {
    if (!garage.length) { box.replaceChildren(el('p', 'mt', 'Suche dein Modell und tippe auf „Zu meinen Modellen“. Dann prüft RC-Finder alle sechs Stunden, ob es neue Gebrauchtanzeigen dafür gibt, solange die Seite offen ist.')); return; }
    const go = btn(run ? 'Prüfung läuft …' : 'Jetzt prüfen', () => los(true)), k = el('div', 'da-zeile'); go.disabled = !!run; k.append(go);
    box.replaceChildren(k, ...garage.map(m => { const w = W[m] || {}, L = w.L || [], b = el('section', 'wm'), n = L.filter(i => i.neu).length, h = el('div', 'da-zeile'); h.append(el('h3', '', m), btn('Alle Teile suchen', () => { $('q').value = m; S.type = ''; draw(); tab('suche'); start(read()); })); b.append(h);
      b.append(el('p', 'mt', run === m ? 'Wird gerade geprüft …' : w.err === 2 ? 'Die Prüfung hat nicht geklappt. Versuche es später noch einmal.' : !w.last ? 'Noch nicht geprüft.' : (L.length ? L.length + (L.length === 1 ? ' gebrauchte Anzeige' : ' gebrauchte Anzeigen') + (n ? ', davon ' + n + ' neu oder billiger' : ', nichts Neues') : 'Zurzeit keine gebrauchten Anzeigen') + '. Geprüft ' + new Date(w.last).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) + '.' + (w.err ? ' Ein Portal hat nicht geantwortet.' : '')));
      const Z = w.auf ? L : L.slice(0, Math.max(5, Math.min(n, 12))); b.append(...Z.map(zeile)); if (L.length > Z.length) b.append(btn((L.length - Z.length) + ' weitere zeigen', () => { w.auf = 1; zeig(); }, 'quiet')); return b; }));
  }
  $('n-merk').addEventListener('click', () => { zeig(); if (neu()) setTimeout(() => { if ($('p-merk').hidden) return; for (const m in W) for (const i of W[m].L || []) delete i.neu; save(); }, 5000); });
  for (const m in W) delete W[m].auf; setTimeout(() => { LISTE.badge(); los(); }, 9000); setInterval(() => { if (!cur?.run) los(); }, 60000); zeig();
  return { neu, los, nimm, zeig, get W() { return W; } };
})();
