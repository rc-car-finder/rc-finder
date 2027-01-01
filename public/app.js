'use strict';
const $ = i => document.getElementById(i), load = (k, d) => { try { return JSON.parse(localStorage.getItem('rc_' + k)) ?? d; } catch { return d; } }, store = (k, v) => { try { localStorage.setItem('rc_' + k, JSON.stringify(v)); } catch { } };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const btn = (x, f, c) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
const link = (e, u) => { if (/^https:\/\//.test(u)) e.href = u; e.target = '_blank'; e.rel = 'noopener noreferrer'; return e; };
const eur = p => p === 0 ? 'Zu verschenken' : p.toLocaleString('de-DE', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const USED = { ka: 'Kleinanzeigen', rcn: 'RC-Network', vinted: 'Vinted', shpock: 'Shpock', markt: 'markt.de' }, SHOP = Object.fromEntries(LADEN.filter(l => l.id).map(l => [l.id, l])), SRC = { ...USED, ...Object.fromEntries(Object.keys(SHOP).map(k => [k, SHOP[k].n])) }, IDS = Object.keys(SRC), F = ['plz', 'km', 'min', 'max', 'ex'];
const NAME = { scale: 'Maßstab', power: 'Antrieb', span: 'Spannweite', kv: 'Drehzahl', amp: 'Strom', kg: 'Stellkraft', cells: 'Zellen', mah: 'Kapazität' };
let S = { kind: '', plz: '30159', km: '100', area: '', type: '', spec: {}, ...load('opts', {}) }, cur = null, garage = load('garage', []), favs = load('favs', {}), saved = load('saved', []), es = null, limit = 60;

// ---------- Eingaben ----------
const read = () => { const o = { q: $('q').value.trim(), kind: S.kind, area: S.area, type: S.type, spec: { ...S.spec }, ship: $('ship').checked, broken: $('broken').checked, only: S.only || '', src: S.only ? [S.only] : IDS.filter(i => $('s-' + i).checked && (!S.kind || (S.kind === 'neu') === !!SHOP[i]) && !(SHOP[i]?.area && S.area && SHOP[i].area !== (S.area === 'heli' ? 'flug' : S.area))), off: IDS.filter(i => !$('s-' + i).checked) }; F.forEach(k => o[k] = $(k).value.trim()); return o; };
const keep = () => { const o = read(); delete o.q; delete o.only; store('opts', o); fText(); };
function draw() {
  document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === S.area))); document.querySelector('.scene').classList.toggle('both', !S.area);
  const hide = k => { const a = RC.T[k].a; return a && S.area && !a.includes(S.area[0]); }; if (S.type && hide(S.type)) S.type = '';
  $('types').replaceChildren(...[['', 'Alles']].concat(Object.keys(RC.T).filter(k => !hide(k)).map(k => [k, RC.T[k].n])).map(([k, n]) => { const b = btn(n, () => { S.type = k; S.spec = {}; draw(); keep(); }, S.type === k ? 'on' : ''); b.setAttribute('aria-pressed', String(S.type === k)); return b; }));
  $('kind').replaceChildren(...[['', 'Gebraucht und neu'], ['alt', 'Nur gebraucht'], ['neu', 'Nur neu aus Shops'], ...(S.only ? [['only', 'Nur bei ' + SRC[S.only]]] : [])].map(([k, n]) => { const b = btn(n, () => { if (k === 'only') return; S.only = ''; S.kind = k; draw(); keep(); }, (S.only ? k === 'only' : S.kind === k) ? 'on' : ''); b.setAttribute('aria-pressed', String(b.className === 'on')); return b; }));
  const fs = RC.filters(S.type, S.area); Object.keys(S.spec).forEach(k => { if (!fs.some(f => f[0] === k)) delete S.spec[k]; });
  $('spec').replaceChildren(...fs.map(([k, n, v]) => { const l = el('label', '', n), s = el('select'); s.id = 'f-' + k; s.append(...[['', 'Egal'], ...v].map(x => new Option(x[1], x[0]))); s.value = S.spec[k] || ''; s.onchange = () => { S.spec[k] = s.value; }; l.append(s); return l; }));
}
// Zeile neben "Filter": was gerade eingestellt ist
function fText() {
  const v = k => $(k).value.trim(), off = IDS.filter(i => !$('s-' + i).checked).length, p = [S.type && RC.T[S.type].n, v('plz') ? v('km') + ' km um ' + v('plz') : 'ganz Deutschland', S.only ? 'nur bei ' + SRC[S.only] : S.kind === 'alt' ? 'nur gebraucht' : S.kind === 'neu' ? 'nur neu' : 'gebraucht und neu', v('min') && 'ab ' + v('min') + ' €', v('max') && 'bis ' + v('max') + ' €', v('ex') && 'ohne „' + v('ex') + '“', $('ship').checked ? '' : 'ohne Versand', $('broken').checked && 'auch Defektes', off && off + (off === 1 ? ' Portal' : ' Portale') + ' aus'];
  $('f-text').textContent = p.filter(Boolean).join(' · ');
}
function fill(o) { S.area = o.area || ''; S.kind = o.kind || ''; S.only = o.only || ''; S.type = o.type || ''; S.spec = { ...o.spec }; F.forEach(k => { if (o[k] != null) $(k).value = o[k]; }); if (o.ship != null) $('ship').checked = o.ship; $('broken').checked = !!o.broken; IDS.forEach(i => $('s-' + i).checked = !(o.off || []).includes(i)); if (o.q != null) $('q').value = o.q; draw(); fText(); }
const tick = i => { const l = el('label'), c = el('input'); c.type = 'checkbox'; c.id = 's-' + i; c.checked = true; l.append(c, SRC[i] + (SHOP[i]?.km ? ' (' + SHOP[i].km + ' km)' : '')); return l; }; $('srcs').append(...Object.keys(USED).map(tick)); $('shops').append(...Object.keys(SHOP).map(tick));
document.querySelectorAll('.pick').forEach(b => b.onclick = () => { S.area = S.area === b.dataset.a ? '' : b.dataset.a; draw(); keep(); if (!$('p-druck').hidden) DRUCK.bereich(S.area); });
$('form').onchange = keep; $('form').onsubmit = e => { e.preventDefault(); $('q').blur(); start(read()); };

function vor() { const q = $('q').value.trim(), a = q.length < 2 ? [] : MODELLE.suggest(q, 8, S.area).filter(n => n.toLowerCase() !== q.toLowerCase()); $('vor').hidden = !a.length; $('vor').replaceChildren(...a.map(n => btn(n, () => { $('q').value = n; $('vor').hidden = true; start(read()); }))); }
$('q').oninput = vor;
function modelle(neu) {   // Seite "Modelle": Marke waehlen, Modell antippen
  const A = $('m-a').value, X = MODELLE.index().all.filter(e => e.ok && e.a === A), f = RC.norm($('m-f').value).replace(/[^a-z0-9]/g, ''); if (neu) { const B = [...new Set(X.map(e => e.b))]; $('m-b').replaceChildren(new Option('Alle Marken', ''), ...B.map(b => new Option(b + ' (' + X.filter(e => e.b === b).length + ')', b))); }
  const b = $('m-b').value, L = X.filter(e => (!b || e.b === b) && (!f || (RC.norm(e.b).replace(/[^a-z0-9]/g, '') + e.j).includes(f)));
  $('m-zahl').textContent = MODELLE.index().all.filter(e => e.ok).length.toLocaleString('de-DE') + ' Modelle und Ausführungen, auch viele, die es nicht mehr zu kaufen gibt. Fehlt deins, gib es einfach in die Suche ein.';
  $('m-l').replaceChildren(...(b || f ? L.slice(0, 400).map(e => btn(b ? e.n : e.b + ' ' + e.n, () => { S.area = e.a; S.type = ''; $('q').value = e.b + ' ' + e.n; draw(); tab('suche'); start(read()); })) : [])); if (!b && !f) $('m-l').append(el('p', 'mt', 'Wähle eine Marke oder gib einen Namen ein.')); else if (!L.length) $('m-l').append(el('p', 'mt', 'Kein Modell mit diesem Namen.')); else if (L.length > 400) $('m-l').append(el('p', 'mt', (L.length - 400) + ' weitere. Grenze die Liste mit einem Namen ein.'));
}
$('m-a').onchange = () => modelle(true); $('m-b').onchange = $('m-f').oninput = () => modelle();
function drawGarage() { $('garage').hidden = !garage.length; $('garage').replaceChildren(el('span', 'lbl', 'Meine Modelle'), ...garage.map(g => btn(g, () => { $('q').value = g; S.type = ''; draw(); start(read()); }))); }
drawGarage();

// ---------- Suche ----------
const when = it => { if (it.ts) return it.ts; const d = it.date || '', n = new Date(); let m = d.match(/(\d{2})\.(\d{2})\.(\d{4})/); if (m) return +new Date(+m[3], m[2] - 1, +m[1]); if (/^(heute|gestern)/i.test(d)) { const h = d.match(/(\d+):(\d+)/) || [0, 0, 0]; return +new Date(n.getFullYear(), n.getMonth(), n.getDate() - /^g/i.test(d), +h[1], +h[2]); } return 0; };
$('fil').oninput = () => { if (cur) { limit = 60; render(); } };
function start(o, sv, wort) {
  $('fil').value = '';
  const tp = !sv && !wort && MODELLE.tipp(o.q), alt = o.q; if (tp) { o.q = tp; $('q').value = tp; }
  $('tipp').hidden = !tp; $('tipp').replaceChildren(...(tp ? [el('span', '', 'Gesucht wird nach „' + tp + '“. '), btn('Doch „' + alt + '“ suchen', () => { $('q').value = alt; start(read(), null, true); })] : []));
  document.body.classList.add('mit'); $('filter').open = false; $('wo').open = false; fText(); es?.close(); const q = RC.query(o); if (!o.src.length) { $('res').hidden = false; $('sum').textContent = 'Wähle mindestens ein Portal aus.'; return; }
  const fm = o.type === 'fz' ? null : MODELLE.find(o.q); $('vor').hidden = true; if (fm?.m.a && o.area && o.area !== fm.m.a) { S.area = o.area = fm.m.a; if (S.type && RC.T[S.type].a && !RC.T[S.type].a.includes(S.area[0])) S.type = o.type = ''; o.src = read().src; draw(); keep(); }
  const pt = o.type || (fm && Object.keys(RC.T).find(k => RC.T[k].w && RC.T[k].w.test(RC.norm(o.q).replace(fm.m.re, ' ')))) || '';
  const nur = sv ? '' : WORTE.rest(o.q, fm, o.type ? null : pt); $('fil').value = nur;
  const c = cur = { fm, pt: nur ? '' : pt, nur, pt0: pt, view: fm ? 'teile' : 'alle', big: {}, o, q, items: new Map(), st: {}, only: '', sv, seen: new Set(sv?.seen || []), run: true }; limit = 60; $('hid').hidden = true;
  o.src.forEach(i => c.st[i] = { open: 0, n: 0 });
  es = new EventSource('api/search?' + new URLSearchParams({ q, shopq: fm?.m.shopq ? fm.m.shopq : o.q ? q : o.type && o.type !== 'fz' ? RC.T[o.type].q : o.area === 'flug' ? 'flugzeug' : o.area === 'heli' ? 'heli' : 'rtr', area: o.area || (fm?.m.a === 'heli' ? 'heli' : ''), plz: o.plz, km: o.km, min: o.min, max: o.max, ship: +o.ship, known: +RC.known(o.q), model: fm?.m.nums ? fm.m.n : fm?.m.a === 'heli' ? 'heli' : '', src: o.src.join() }) + (fm ? MODELLE.queries(fm, pt).map(x => '&x=' + encodeURIComponent(x)).join('') : ''));
  es.onmessage = e => {
    const r = JSON.parse(e.data), s = c.st[r.src]; if (r.start) { s.open++; return render(); } if (!r.part) s.open--;
    if (r.error && !r.x) s.err = 'Fehler'; if (r.blocked) s.err = 'gesperrt';
    for (const it of r.items || []) {
      if (!/^https:\/\//.test(it.url || '') || /^hol dir die app/i.test(it.title)) continue; const key = r.src + ':' + it.id, old = c.items.get(key); if (old) { if (r.mail === false) old.mail = false; if (old.alt && !it.alt) { old.price = it.price; old.stock = it.stock; delete old.alt; } continue; }
      it.src = r.src; it.key = key; it.shop = !!SHOP[r.src]; it.nr = RC.nums(it.title); if (it.shop && !it.nr.length) it.nr = RC.nums(it.desc).slice(0, 1); it.mail = r.mail; it.ix = (s.n = (s.n || 0) + 1); it.t = when(it); it.j = RC.judge(it, o); it.x = r.x; if (fm) { it.j2 = RC.judge(it, { ...o, q: '', type: '', spec: {}, broken: true }); refit(c, it); }
      if (!it.j2 || it.j2.why) if (r.src === 'rcn' && /^(?:Suchwort|anderes Teil|kein komplettes)/.test(it.j.why)) continue; it.neu = !!sv && !c.seen.has(key); c.items.set(key, it);
    }
    render();
  };
  const nurHinweis = (wort, davor) => {   // wort leer: nichts gefunden, alles zeigen
    [...$('tipp').children].slice(tp ? 2 : 0).forEach(x => x.remove()); $('tipp').hidden = false; c.nur = wort; c.pt = wort ? '' : pt; $('fil').value = wort;
    $('tipp').append(el('span', '', (davor ? 'Für „' + davor + '“ ist nichts dabei. ' : '') + (wort ? 'Gezeigt werden nur Treffer mit „' + wort + '“. ' : 'Gezeigt werden alle Teile dieser Art.')));
    if (wort) $('tipp').append(btn('Alle Teile zeigen', () => { [...$('tipp').children].slice(tp ? 2 : 0).forEach(x => x.remove()); $('tipp').hidden = !tp; c.nur = ''; c.pt = pt; $('fil').value = ''; limit = 60; render(); }));
  };
  const hat = w => [...c.items.values()].some(i => i.fit && i.fit.g !== 'fz' && WORTE.drin(i, WORTE.teile(w)));
  if (nur) nurHinweis(nur);
  const end = bad => { es.close(); c.run = false; c.ab = bad; if (c.fm && LERNEN.offen(c.fm)) LERNEN.nimm(c.fm, [...c.items.values()]); if (!bad && c.nur && $('fil').value === nur && !hat(nur)) { const k = WORTE.ohneLage(nur); nurHinweis(k !== nur && hat(k) ? k : '', nur); } for (const i in c.st) { if (bad && c.st[i].open > 0) c.st[i].err = 'Fehler'; c.st[i].open = 0; } if (c.sv && !bad) { c.sv.seen = [...new Set([...c.items.keys(), ...c.sv.seen])].slice(0, 1500); c.sv.last = Date.now(); store('saved', saved); } render(); };
  es.addEventListener('done', () => end(false)); es.onerror = () => end(true); $('res').hidden = false; render(); if (fm) PLAN.load(c);
}
const median = a => { a.sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const refit = (c, it) => { it.fit = MODELLE.passt(it, it.j2, c.fm, c.o.broken); };
// Worauf die Suche noch wartet, sobald es nur noch wenige Quellen sind
const wartet = c => { const W = Object.keys(c.st).filter(i => c.st[i].open > 0).map(i => SRC[i]), da = [...c.items.values()].length; return W.length && W.length < 4 && da ? 'Suche läuft noch bei ' + (W.length > 1 ? W.slice(0, -1).join(', ') + ' und ' : '') + W.at(-1) + ' … ' : 'Suche läuft … '; };
let due = 0; function render() { if (!due) due = setTimeout(() => { due = 0; paint(); }, 60); }
// Filter in den Treffern: jedes Wort muss im Titel oder in der Teilenummer vorkommen
function paint() {
  const c = cur, o = c.o, FW = WORTE.teile($('fil').value), all = [...c.items.values()], V = c.view === 'plan' ? 'teile' : c.view, ok = V === 'alle' ? all.filter(i => !i.j.why) : all.filter(i => i.fit && (V === 'modell') === (i.fit.g === 'fz') && (V === 'modell' || !c.pt || i.fit.g === c.pt)).filter(i => !FW.length || WORTE.drin(i, FW)), out = V === 'alle' ? all.filter(i => i.j.why && !i.x) : [];
  $('state').replaceChildren(btn('Alle ' + ok.length, () => { c.only = ''; $('wo').open = false; render(); }, c.only ? '' : 'on'), ...o.src.filter(i => c.st[i].open > 0 || c.st[i].err || ok.some(x => x.src === i)).map(i => { const s = c.st[i]; return btn(SRC[i] + ' ' + (s.open > 0 ? '…' : s.err || ok.filter(x => x.src === i).length), () => { c.only = c.only === i ? '' : i; $('wo').open = false; render(); }, (c.only === i ? 'on' : '') + (s.err ? ' bad' : '')); }));
  { const x = o.src.filter(i => c.st[i].err).length; $('wo-t').textContent = (c.only ? SRC[c.only] : 'Alle Portale') + (x && !c.only ? ' (' + x + ' ohne Antwort)' : ''); }
  const L = ok.filter(i => !c.only || i.src === c.only), so = $('sort').value, p = i => i.price ?? 1e9, dist = i => SHOP[i.src] ? SHOP[i.src].km ?? 900 : i.km ?? 800;
  L.sort(so === 'up' ? (a, b) => p(a) - p(b) : so === 'down' ? (a, b) => (b.price || 0) - (a.price || 0) : so === 'new' ? (a, b) => b.t - a.t : so === 'reg' ? (a, b) => dist(a) - dist(b) : (a, b) => b.neu - a.neu || !!b.j.exact - !!a.j.exact || a.j.miss.length - b.j.miss.length || (a.stock === false) - (b.stock === false) || a.ix % 1000 - b.ix % 1000);
  // Vergleich nur, wenn nach etwas Bestimmtem gesucht wurde und dieselbe Teileart gemeint ist
  const g = {}; if (V !== 'teile') if (RC.words(o.q).length > 1 || (o.type && o.type !== 'fz' && Object.values(o.spec).some(Boolean))) ok.forEach(i => { if (!i.shop && i.price > 0 && !i.auction && i.j.exact && !i.j.def && i.j.types.length === 1) (g[i.j.types[0]] ||= []).push(i.price); }); c.med = {}; for (const k in g) if (g[k].length >= 8) c.med[k] = median(g[k]);
  c.neu = {}; for (const i of all) if (i.shop && i.price > 0 && i.stock !== false && i.nr.length === 1 ) (c.neu[i.nr[0]] ||= []).push(i);
  for (const k in c.neu) c.neu[k].sort((a, b) => a.price - b.price);
  const newest = V === 'modell' ? all.filter(i => i.shop && i.fit?.g === 'fz' && i.fit.lv === 0 && i.price > 0 && i.stock !== false).sort((a, b) => a.price - b.price)[0] : null;
  const top = Object.keys(c.med).sort((a, b) => g[b].length - g[a].length)[0], neu = L.filter(i => i.neu).length;
  const AG = V === 'teile' && !c.pt ? L.filter(i => i.fit.lv === 2) : [], VL = V === 'teile' ? L.filter(i => i.fit.lv === 3) : [], EG = L.length - AG.length - VL.length, ag = {}; AG.forEach(i => ag[i.fit.g] = (ag[i.fit.g] || 0) + 1);   // allgemeine Teile (Akkus, Lader ...) getrennt zaehlen
  const dazu = AG.length ? ', dazu ' + AG.length + ' allgemeine: ' + Object.entries(ag).sort((a, b) => b[1] - a[1]).map(([k, n]) => RC.T[k].n + ' ' + n).join(', ') : '';
  // Stoerung beim Namen nennen: Programm weg oder Portale nicht erreichbar, statt "Nichts gefunden"
  const stumm = c.run || c.ab ? [] : o.src.filter(i => c.st[i].err && !/robot|sperr|block/i.test(c.st[i].err)), fern = o.src.filter(i => !/^(?:metz|livehobby|woh|vicasso)$/.test(i)), netz = fern.length > 2 && fern.every(i => stumm.includes(i));
  const stoer = c.ab ? 'Die Suche wurde unterbrochen, weil das RC-Finder-Programm nicht mehr läuft. Starte es über die Verknüpfung auf dem Desktop, dann sucht die Seite von selbst weiter. ' : netz ? 'Keine Verbindung zu den Portalen. Prüfe dein Internet und suche dann noch einmal. ' : stumm.length ? (stumm.length === 1 ? SRC[stumm[0]] + ' hat' : stumm.length + ' Portale haben') + ' nicht geantwortet. ' : '';
  $('sum').textContent = stoer + (c.run ? wartet(c) : '') + (L.length ? (EG || 'Keine') + (V === 'teile' ? (!EG ? ' passenden Teile' : EG === 1 ? ' passendes Teil' : ' passende Teile') : L.length === 1 ? ' Angebot' : ' Angebote') + ' für „' + (c.fm && V !== 'alle' ? MODELLE.name(c.fm) : c.q) + '“' + dazu + (VL.length ? (dazu ? ' und ' : ', dazu ') + VL.length + ' eventuell passende' : '') + (neu ? ', davon ' + neu + ' neu' : '') + (top ? '. Mittlerer Gebrauchtpreis ' + RC.T[top].n + ': ' + eur(Math.round(c.med[top])) : '') + (newest ? '. Neu ab ' + eur(newest.price) + ' bei ' + SRC[newest.src] : '') + '.' : c.run || c.ab || netz ? '' : FW.length ? 'Kein Treffer enthält „' + $('fil').value.trim() + '“. Leere das Feld „In den Treffern suchen“, um wieder alles zu sehen.' : 'Nichts Passendes gefunden. Versuche weniger Wörter, einen größeren Umkreis oder „Alles“ statt einer Teileart.');
  const e = encodeURIComponent, n = $('ext'); n.replaceChildren(...[['eBay', 'https://www.ebay.de/sch/i.html?_nkw=' + e(/\brc\b/i.test(c.q) || RC.known(c.q) ? c.q : 'rc ' + c.q) + '&LH_ItemCondition=3000%7C7000&LH_PrefLoc=1' + (o.min ? '&_udlo=' + o.min : '') + (o.max ? '&_udhi=' + o.max : '')], ['Facebook', 'https://www.facebook.com/marketplace/category/search/?query=' + e(c.q)]].concat(o.area && o.area !== 'auto' ? [] : [['Rockcrawler', 'https://www.rockcrawler.de/marktplatz/']]).map(([t, u]) => link(el('a', '', t), u)));
  $('save').textContent = c.sv ? 'Suche ist gemerkt' : 'Suche merken'; $('save').disabled = !!c.sv || c.run;
  $('filz').hidden = c.view === 'plan' || !FW.length && ok.length < 9; model(c, all); PLAN.show(c); $('groups').replaceChildren(...(V === 'teile' ? groups(c, L, so) : []));
  $('list').replaceChildren(...(V === 'teile' ? [] : L.slice(0, limit).map(i => card(i, c.med)))); $('more').hidden = V === 'teile' || L.length <= limit;
  if (L.length && !c.jump) { c.jump = true; if (scrollY < $('res').offsetTop - 80) $('res').scrollIntoView({ block: 'start' }); }
  const by = {}; out.forEach(i => by[i.j.why] = (by[i.j.why] || 0) + 1); $('why').hidden = !out.length;
  $('why').textContent = ($('hid').hidden ? out.length + ' aussortierte ansehen: ' : 'Aussortierte ausblenden: ') + Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[1] + ' × ' + x[0]).join(', ');
  $('hid').replaceChildren(...($('hid').hidden ? [] : out.slice(0, 100).map(i => card(i))));
}
function model(c, all) {
  const b = $('model'), f = c.fm; b.hidden = !f; if (!f) return; const n = v => all.filter(i => !c.only || i.src === c.only).filter(i => v === 'alle' ? !i.j.why : i.fit && (v === 'modell') === (i.fit.g === 'fz') && (v === 'modell' || (c.pt ? i.fit.g === c.pt && i.fit.lv !== 3 : i.fit.lv < 2))).length;
  const chip = (t, on, fn) => { const x = btn(t, fn, on ? 'on' : ''); x.setAttribute('aria-pressed', String(on)); return x; }, row = (...x) => { const r = el('div', 'chips'); r.append(...x); return r; };
  const nm = f.m.own && !(f.m.kat && f.m.ok) ? c.o.q : MODELLE.name(f), drin = garage.find(g => g === nm || MODELLE.name(MODELLE.find(g) || f) === MODELLE.name(f) && !!MODELLE.find(g)), has = !!drin, hd = el('div', 'mh'); hd.append(el('h2', '', nm), btn(has ? 'Aus meinen Modellen entfernen' : 'Zu meinen Modellen', () => { garage = has ? garage.filter(x => x !== drin) : [...garage, nm]; store('garage', garage); drawGarage(); if (!has) { LERNEN.hole(nm); LERNEN.nimm(f, [...c.items.values()]); } render(); }));
  b.replaceChildren(hd); const d = MODELLE.facts(f); const gl = MODELLE.gelernt[MODELLE.name(f)] || {}, gt = [gl.scale && 'Maßstab 1:' + gl.scale, gl.cells && 'Akku ' + gl.cells + 'S', gl.span && 'Spannweite ' + String(gl.span).replace('.', ',') + ' m'].filter(Boolean); b.append(el('p', '', d.length ? d.join(' · ') + (gl.hand ? ' (von dir eingetragen)' : '') : gt.length ? gt.join(' · ') + ' (aus Angeboten ermittelt, bitte prüfen)' : 'Für dieses Modell sind keine Daten hinterlegt. Gezeigt werden Teile, die es im Titel nennen.')); if (!c.run && LERNEN.offen(f)) b.append(LERNEN.eintrag(f)); if (f.m.kat && !f.m.ok) b.append(el('p', 'mt', 'Diesen Modellnamen konnten wir in keinem Verzeichnis nachweisen. Prüfe die Schreibweise.')); rare(c, b, n('teile'));
  if (f.m.v) { b.append(el('p', 'mt', f.v < 0 ? 'Welche Version hast du? Dann werden falsche Teile aussortiert.' : 'Version')); b.append(row(...f.m.v.map((v, i) => chip(v[0], f.v === i, () => { let q = c.o.q; f.m.v.forEach(x => { q = q.replace(new RegExp('\\s*\\b' + x[0].replace(/[^\w]/g, '.') + '\\b', 'i'), ''); }); $('q').value = q.trim() + (f.v === i ? '' : ' ' + v[0]); start({ ...c.o, q: $('q').value }); })))); }
  const VS = f.m.v ? [] : MODELLE.versionen(f); if (VS.length) b.append(el('p', 'mt', VS[0].on ? 'Welche Ausführung hast du? Dann werden falsche Teile aussortiert.' : 'Ausführung'), row(...VS.map(v => chip(v.kurz, v.on, () => { $('q').value = v.n; start(read()); }))));
  if (c.view !== 'plan') b.append(...PLAN.teaser(c));
  const tabs = row(...[['teile', 'Passende Teile'], ['modell', 'Das Modell selbst'], ['alle', 'Alle Treffer'], ...(c.view === 'plan' && c.plan?.cars.length ? [['plan', 'Explosionszeichnung']] : [])].map(([k, t]) => chip(k === 'plan' ? t : t + ' ' + n(k), c.view === k, () => { c.view = k; limit = 60; render(); })).toSpliced(1, 0, ...evtChip(c, all)), btn('Selber drucken', () => { tab('druck', true); DRUCK.zeig(nm); scrollTo(0, 0); })); tabs.classList.add('tabs'); b.append(tabs);
}
function rare(c, b, n) {   // kaum Teile: was jetzt noch hilft
  if (c.run || c.view !== 'teile' || c.pt || c.only || n >= 12) return; const e = encodeURIComponent, x = el('div', 'rar'), nm = c.fm.m.own ? c.o.q : MODELLE.name(c.fm), K = MODELLE.kin(c.fm), r = el('div', 'links');
  x.append(el('p', '', n ? 'Für dieses Modell gibt es gerade nur wenige Teile.' : 'Für dieses Modell gibt es gerade keine Teile.')); r.append(link(el('a', '', 'eBay weltweit'), 'https://www.ebay.com/sch/i.html?_nkw=' + e(nm + ' parts') + '&LH_PrefLoc=2'), link(el('a', '', 'Forum RC-Network durchsuchen'), 'https://www.google.com/search?q=' + e('site:rc-network.de ' + nm + ' ersatzteile')), btn('Teile selber drucken', () => { tab('druck', true); DRUCK.zeig(nm); }));
  if (c.o.plz) r.append(btn('In ganz Deutschland suchen', () => { $('plz').value = ''; keep(); start(read()); })); x.append(r);
  if (K.length) { const k = el('div', 'chips'); k.append(...K.map(m => btn(m, () => { $('q').value = m; start(read()); }))); x.append(el('p', 'mt', 'Modelle mit ähnlichem Namen, möglicherweise Teilespender. Ob Teile passen, ist nicht belegt:'), k); }
  x.append(el('p', 'mt', 'Tipp: Mit „Suche merken“ siehst du beim nächsten Mal sofort, was neu eingestellt wurde. Motor, Regler, Servo und Empfänger sind meist Standardteile und lassen sich ersetzen.')); b.append(x);
}
// Knopf, der zum Bereich "Eventuell passend" springt
function evtChip(c, all) {
  const n = all.filter(i => i.fit?.lv === 3 && (!c.only || i.src === c.only) && (!c.pt || i.fit.g === c.pt)).length; if (!n) return [];
  return [btn('Eventuell passend ' + n, () => { c.view = 'teile'; $('fil').value = c.nur || ''; paint(); $('evt')?.scrollIntoView({ block: 'start' }); })];
}
function groups(c, L, so) {
  const V = L.filter(i => i.fit.lv === 3), out = gruppen(c, L.filter(i => i.fit.lv !== 3), so, ''); if (!V.length) return out;
  const s = el('section', 'evt'); s.id = 'evt'; s.append(el('h2', '', 'Eventuell passende Teile'), el('p', 'mt', 'Für diese Teile ist nicht belegt, dass sie bei dir passen. Der Grund steht an jedem Teil. Frag vor dem Kauf nach oder vergleiche die Teilenummer.'), ...gruppen(c, V, so, 'e_')); return [...out, s];
}
function gruppen(c, L, so, vor) {
  const a = c.fm.m.a || c.o.area; let order = c.fm.m.nums ? ['antrieb', 'karo', 'zub', ...MODELLE.ORDER[a].filter(k => !['antrieb', 'karo', 'zub'].includes(k))] : a ? MODELLE.ORDER[a] : [...new Set([...MODELLE.ORDER.auto, ...MODELLE.ORDER.flug])];
  const spaet = k => !c.pt && /^(?:akku|lader)$/.test(k) ? 1 : 0; order = [...order].sort((x, y) => spaet(x) - spaet(y));   // Akkus und Lader nach den eigentlichen Teilen
  const jump = el('div', 'chips jump'), out = order.map(k => { const X = L.filter(i => i.fit.g === k); if (!X.length) return null; if (!so) { const nb = i => i.fit.nb || 0; X.sort((x, y) => nb(x) - nb(y) || x.fit.lv - y.fit.lv || (x.stock === false) - (y.stock === false)); const u = X.filter(i => !i.shop), s = X.filter(i => i.shop), m = []; for (let i = 0; m.length < X.length; i++) { if (u[i]) m.push(u[i]); if (s[i]) m.push(s[i]); } X.splice(0, X.length, ...m.sort((x, y) => nb(x) - nb(y) || x.fit.lv - y.fit.lv)); }
    const s = el('section', 'grp'), h = el('h3', '', RC.T[k].n), pr = X.filter(i => i.price > (i.shop ? 0 : 1) && i.stock !== false).map(i => i.price), g = el('div', 'cards'), n = c.big[vor + k] || 4; h.append(el('small', '', X.length + (X.length === 1 ? ' Angebot' : ' Angebote') + (pr.length ? ', ab ' + eur(Math.min(...pr)) : X.every(i => i.stock === false) ? ', alle ausverkauft' : ''))); g.append(...X.slice(0, n).map(i => card(i))); s.append(h, g);
    if (X.length > n) s.append(btn(X.length - n <= 60 ? (n > 4 ? 'Die letzten ' + (X.length - n) + ' zeigen' : 'Alle ' + X.length + ' zeigen') : 'Weitere 60 von ' + X.length + ' zeigen', () => { c.big[vor + k] = n + 60; render(); }, 'wide quiet'));
    if (n > 4 && X.length > 4) s.append(btn('Weniger zeigen', () => { c.big[vor + k] = 0; render(); s.scrollIntoView({ block: 'start' }); }, 'wide quiet')); jump.append(btn(RC.T[k].n + ' ' + X.length, () => s.scrollIntoView({ block: 'start' }))); return s; }).filter(Boolean);
  return out.length > 2 ? [jump, ...out] : out;
}
function card(it, med) {
  const c = el('article', 'card'), a = link(el('a', 'pic'), it.url), b = el('div', 'in'), pv = !!(cur && cur.view !== 'alle' && it.fit), j = pv ? it.j2 : it.j; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true');
  if (/^https:/.test(it.img || '')) { const m = el('img'); m.loading = 'lazy'; m.alt = ''; m.referrerPolicy = 'no-referrer'; m.onerror = () => m.remove(); m.src = it.img; a.append(m); } if (it.neu) a.append(el('span', 'neu', 'Neu'));
  const p = el('div', 'pr', it.price != null ? eur(it.price) + ' ' : it.vb ? 'Preis VB' : it.guess ? it.guess.map(eur).join(' / ') : it.txt ? 'Kein Preis genannt' : it.shop ? 'Preis im Shop' : 'Preis im Beitrag'); if (it.price != null && it.vb) p.append(el('small', '', 'VB')); if (it.auction) p.append(el('small', '', 'Auktion')); b.append(p, link(el('a', 'ti', it.title), it.url));
  const tg = RC.tags(j); if (tg.length) { const t = el('div', 'tg'); t.append(...tg.map(x => el('span', '', x))); b.append(t); }
  const m = med && j.exact && j.types.length === 1 && med[j.types[0]]; if (m && !it.shop && it.price > 0 && !it.auction && !j.def && it.price <= m * .75) b.append(el('div', 'good', Math.round((1 - it.price / m) * 100) + ' % unter dem mittleren Preis'));
  if (pv && it.fit.why) b.append(el('div', 'fit' + (it.fit.lv ? ' chk' : ''), it.fit.why));
  const nw = it.nr?.length === 1 && cur?.neu?.[it.nr[0]]?.find(x => RC.sameLook(x.title, it.title));
  if (nw && nw.key !== it.key && it.price > 1 && (!it.shop || nw.price < it.price * .9) && !/konvolut|\bset\b|[+&]|\d ?x\b|\bund\b/i.test(it.title)) { const more = !it.shop && it.price >= nw.price, x = link(el('a', 'cmp' + (more || it.shop ? ' warn' : ''), (it.shop ? 'Günstiger bei ' : more ? 'Neu nicht teurer: ' : 'Neu ab ') + (it.shop ? SRC[nw.src] + ': ' + eur(nw.price) : eur(nw.price) + ' bei ' + SRC[nw.src])), nw.url); x.title = 'Artikelnummer ' + it.nr[0]; b.append(x); }
  if (j.why) b.append(el('div', 'warn', 'Aussortiert: ' + j.why)); else if (j.def) b.append(el('div', 'warn', 'Defekt oder Bastlerware')); if (j.miss?.length) b.append(el('div', 'mt', 'Keine Angabe: ' + j.miss.map(k => NAME[k]).join(', ')));
  if (it.shop) { const s = SHOP[it.src], x = el('div', 'mt', 'Neu bei ' + s.n); if (s.km) x.append(' ', el('span', 'reg', s.ort + ', ' + s.km + ' km')); b.append(x); if (it.stock != null) b.append(el('div', it.stock ? 'good' : 'warn', (it.stock ? 'Auf Lager' : 'Nicht auf Lager') + (it.alt ? ' (Stand ' + it.alt + ')' : ''))); }
  else b.append(el('div', 'mt', [SRC[it.src], it.ort && (it.plz ? it.plz + ' ' : '') + it.ort, it.km != null && it.km + ' km', (it.mail && it.src === 'ka' || it.canShip) && 'Versand möglich', it.ts ? new Date(it.ts).toLocaleDateString('de-DE') : it.date].filter(Boolean).join(' · ')));
  if (it.txt) b.append(el('div', 'txt', it.txt));
  const ac = el('div', 'act'); if (it.src === 'rcn' && !it.txt) { const x = btn(it.busy ? 'Lädt …' : it.bad ? 'Nicht lesbar, öffne die Anzeige' : 'Beitrag lesen', () => readPost(it)); x.disabled = !!it.busy; ac.append(x); }
  const f = btn(favs[it.key] ? 'Gemerkt' : 'Merken', () => { if (favs[it.key]) delete favs[it.key]; else favs[it.key] = pack(it); store('favs', favs); f.textContent = favs[it.key] ? 'Gemerkt' : 'Merken'; f.classList.toggle('on', !!favs[it.key]); }, favs[it.key] ? 'on' : ''); ac.append(f); b.append(ac); c.append(a, b); return c;
}
async function readPost(it) {
  const again = () => $('p-merk').hidden ? render() : marks(); it.busy = true; it.bad = false; again();
  try { const r = await (await fetch('api/detail?url=' + encodeURIComponent(it.url))).json(); if (!r.text) throw 0; it.txt = r.text; const g = RC.price(r.text); if (it.price == null && g.length === 1) it.price = g[0]; else if (it.price == null && g.length) it.guess = g.slice(0, 3); } catch { it.bad = true; }
  it.busy = false; if (favs[it.key]) { favs[it.key] = pack(it); store('favs', favs); } again();
}
const pack = it => ({ ...it, neu: false, busy: false, desc: undefined, fit: undefined, j2: undefined, j: { ...(it.j2 || it.j), why: '', miss: [] }, at: favs[it.key]?.at || Date.now() });
$('sort').onchange = render; $('more').onclick = () => { limit += 60; render(); }; $('why').onclick = () => { $('hid').hidden = !$('hid').hidden; render(); };
$('save').onclick = () => { const s = { id: Date.now(), o: cur.o, last: Date.now(), seen: [...cur.items.keys()].slice(0, 1500) }; saved.unshift(s); cur.sv = s; store('saved', saved); render(); };

// ---------- Gemerkt ----------
function tab(m, still) { for (const k of ['suche', 'modelle', 'druck', 'laden', 'merk']) { $('p-' + k).hidden = k !== m; $('n-' + k).classList.toggle('on', k === m); } if (m === 'merk') marks(); else if (m === 'druck' && !still) DRUCK.zeig(); else if (m === 'modelle') { if (!$('m-b').options.length) { if (S.area) $('m-a').value = S.area; modelle(true); } } else if (m === 'suche' && cur) render(); }
for (const k of ['suche', 'modelle', 'druck', 'laden', 'merk']) $('n-' + k).onclick = () => tab(k);
$('laden').append(...LADEN.filter(l => l.km != null).sort((a, b) => !!a.rest - !!b.rest || a.km - b.km).map(l => { const r = el('div', 'sv'), d = el('div');
  d.append(el('b', '', l.n), el('div', 'mt', [l.adr, l.tel && 'Tel. ' + l.tel].filter(Boolean).join(' · ')), el('div', '', l.info)); if (l.call) d.append(el('div', 'warn', 'Vorher anrufen')); r.append(el('div', 'km', l.km + ' km'), d);
  if (l.id) r.append(btn('Hier suchen', () => { S.only = l.id; if (l.area) S.area = l.area; draw(); tab('suche'); scrollTo(0, 0); $('q').focus(); }));
  if (l.web) r.append(link(el('a', '', 'Website'), l.web)); if (l.adr && !l.online) r.append(link(el('a', '', 'Route'), 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(l.n + ', ' + l.adr))); return r; }));
function marks() {
  $('saved').replaceChildren(...saved.map(s => { const r = el('div', 'sv'), d = el('div'), o = s.o; d.append(el('b', '', o.q || RC.query(o)), el('div', 'mt', [{ auto: 'Autos', flug: 'Flugzeuge', heli: 'Hubschrauber' }[o.area], o.type && RC.T[o.type].n, o.plz && o.plz + ' + ' + o.km + ' km', o.max && 'bis ' + o.max + ' €', 'zuletzt ' + new Date(s.last).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })].filter(Boolean).join(' · ')));
    r.append(d, btn('Neue Angebote prüfen', () => { fill(o); tab('suche'); start(o, s); }), btn('Löschen', () => { saved = saved.filter(x => x !== s); store('saved', saved); marks(); })); return r; })); if (!saved.length) $('saved').append(el('p', 'mt', 'Tippe nach einer Suche auf „Suche merken“. Beim nächsten Prüfen siehst du dann, was neu ist.'));
  $('favs').replaceChildren(...Object.values(favs).sort((a, b) => b.at - a.at).map(i => card(i))); if (!Object.keys(favs).length) $('favs').append(el('p', 'mt', 'Noch keine Anzeige gemerkt.'));
}
const live = new EventSource('api/alive'); live.onerror = () => { $('off').hidden = false; }; live.onopen = () => { $('off').hidden = true; if (cur?.ab) start({ ...cur.o }, cur.sv, true); };
fill(S);
