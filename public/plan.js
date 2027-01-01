'use strict';
// Explosionszeichnung zum gesuchten Modell: Teil antippen, Angebote mit genau dieser Nummer sehen
const PLAN = (() => {
  const api = async (p, o) => { const r = await fetch('api/plan' + p + '?' + new URLSearchParams(o)); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
  const pic = (P, car, s) => 'api/plan/bild?' + new URLSearchParams({ b: P.brand, id: car.id, s });
  const SHOPS_NR = ['berlinski', 'metz', 'dedition', 'lindinger', 'voltmaster', 'rbc', 'kleinkram', 'rctech', 'vicasso', 'livehobby', 'woh'], done = new Map(); let es = null, P = null;

  async function load(c, from = 0) {
    const p = c.plan ||= { cars: [], brand: '', car: 0, sheet: 0, data: {}, z: 1, run: true, el: null }; p.run = true; p.err = false; render();
    try { for (let n = from, t = 0; ; t++) { const r = await api('', { q: MODELLE.name(c.fm), was: c.q || '', from: n }); p.brand = r.brand; p.cars.push(...r.cars); p.next = r.next; n = r.next; if (r.cars.length || !n || t > 1) break; } } catch { p.err = true; }
    p.run = false; if (cur === c) { if (c.view === 'plan') build(c); render(); }
  }
  function teaser(c) {   // Vorschau im Kasten des Modells
    const p = c.plan; if (!p) return []; if (!p.cars.length) return [el('p', 'mt', p.run ? 'Explosionszeichnung wird gesucht …' : p.err ? 'Die Explosionszeichnung konnte gerade nicht geladen werden.' : 'Für dieses Modell haben wir keine Explosionszeichnung gefunden.'), ...(p.run ? [] : [link(el('a', '', 'Im Netz nach der Zeichnung suchen'), 'https://www.google.com/search?q=' + encodeURIComponent(MODELLE.name(c.fm) + ' Explosionszeichnung exploded view'))])];
    if (!p.tease) { const b = btn('', () => open(c), 'tease'), i = el('img'), d = el('span'); i.alt = ''; i.src = pic(p, p.cars[0], p.cars[0].sheets[0].id); d.append(el('b', '', 'Explosionszeichnung öffnen'), 'Teil in der Zeichnung antippen und Angebote dafür sehen'); b.append(i, d); p.tease = b; }
    return [p.tease];
  }
  function open(c) { c.view = 'plan'; if (!c.plan.el) build(c); render(); setTimeout(() => $('plan').scrollIntoView({ block: 'start' }), 120); }
  function show(c) {
    const on = c.view === 'plan' && !!c.plan?.cars.length; $('res').classList.toggle('zeichnung', on); $('plan').hidden = !on; if (!on) { if (es) { es.close(); es = null; } return; }
    if (!c.plan.el) build(c); if ($('plan').firstChild !== c.plan.el) $('plan').replaceChildren(c.plan.el); remark(c);
  }

  function build(c) {
    const p = P = c.plan, car = p.cars[p.car], sh = car.sheets[p.sheet] || car.sheets[0], root = p.el = el('div'), bar = el('div', 'zoom'), tabs = el('div', 'zoom');
    const sel = el('select'); sel.setAttribute('aria-label', 'Ausführung des Modells'); p.cars.forEach((x, i) => { const o = el('option', '', x.n); o.value = i; o.selected = i === p.car; sel.append(o); });
    if (p.next) { const o = el('option', '', p.run ? 'Weitere werden geladen …' : 'Weitere Ausführungen suchen …'); o.value = 'mehr'; o.disabled = p.run; sel.append(o); }
    sel.onchange = () => { if (sel.value === 'mehr') { sel.value = p.car; return load(c, p.next).then(() => 0); } p.car = +sel.value; p.alle = null; p.sheet = 0; p.nr = ''; build(c); render(); };
    car.sheets.forEach((x, i) => { const b = btn(x.n, () => { p.sheet = i; p.nr = ''; build(c); render(); }, i === p.sheet ? 'on' : ''); b.dataset.blatt = i; b.append(el('i')); b.setAttribute('aria-pressed', String(i === p.sheet)); tabs.append(b); });
    const stage = p.stage = el('div', 'stage'), sheet = el('div', 'sheet'), img = el('img'), side = el('div', 'teil'), g = el('div', 'pl'); stage.tabIndex = 0; stage.setAttribute('aria-label', 'Zeichnung ' + sh.n);
    img.alt = 'Explosionszeichnung ' + car.n + ', ' + sh.n; img.src = pic(p, car, sh.id); sheet.append(img); stage.append(sheet); g.append(stage, side);
    const size = keep => { const r = p.ratio || 1.5; stage.style.height = Math.min(innerWidth <= 900 ? innerHeight * .56 : innerHeight * .78, Math.max(300, stage.clientWidth / r + 3)) + 'px'; const w = Math.min(stage.clientWidth, stage.clientHeight * r) * p.z || 600, fx = (stage.scrollLeft + stage.clientWidth / 2) / (stage.scrollWidth || 1), fy = (stage.scrollTop + stage.clientHeight / 2) / (stage.scrollHeight || 1); sheet.style.width = w + 'px'; sheet.style.height = w / r + 'px'; if (keep) { stage.scrollLeft = fx * stage.scrollWidth - stage.clientWidth / 2; stage.scrollTop = fy * stage.scrollHeight - stage.clientHeight / 2; } };
    p.zoom = z => { p.z = Math.max(1, Math.min(8, z)); size(true); }; img.onload = () => { p.ratio = img.naturalWidth / img.naturalHeight; size(); if (p.nr) goto(p); };
    const minus = btn('−', () => p.zoom(p.z / 1.5)), plus = btn('+', () => p.zoom(p.z * 1.5)); minus.setAttribute('aria-label', 'Verkleinern'); plus.setAttribute('aria-label', 'Vergrößern'); bar.append(sel, minus, plus, btn('Ganze Zeichnung', () => p.zoom(1)));
    stage.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); p.zoom(p.z * (e.deltaY < 0 ? 1.2 : 1 / 1.2)); } }, { passive: false });
    let from = null, moved = false; stage.onpointerdown = e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0) from = [e.clientX, e.clientY, stage.scrollLeft, stage.scrollTop]; };
    stage.onpointermove = e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (Math.abs(x) + Math.abs(y) > 6) { moved = true; stage.classList.add('zieht'); } if (moved) { stage.scrollLeft = from[2] - x; stage.scrollTop = from[3] - y; } };
    stage.onpointerup = stage.onpointerleave = () => { from = null; stage.classList.remove('zieht'); }; stage.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    if (p.watch) p.watch.disconnect(); p.watch = new ResizeObserver(() => size(true)); p.watch.observe(stage); if (innerWidth < 700 && !p.nr) p.z = 2.4;
    const src = el('p', 'mt', 'Zeichnung: '); src.append(link(el('a', '', car.src || 'Hobbies Direct'), car.url), car.src ? '. Offizielle Zeichnung des Herstellers.' + (car.note ? ' ' + car.note : '') : '. Die Nummern liest der PC selbst aus dem Bild, prüfe sie vor dem Kauf.');
    root.append(bar); if (car.sheets.length > 1) root.append(tabs); root.append(g, src); side.append(el('p', '', 'Teilenummern werden gelesen …')); p.side = side;
    const k = car.id + '-' + sh.id; (p.data[k] ||= api('/blatt', { b: p.brand, id: car.id, s: sh.id })).then(d => {
      if (p.el !== root) return; p.d = d; for (const s of d.spots) { const b = btn('', () => pick(c, s.nr)), t = d.parts.find(x => x.nr === s.nr); b.dataset.nr = s.nr; b.tabIndex = -1; b.title = s.nr + (t?.n ? ': ' + t.n : ''); b.setAttribute('aria-label', 'Teil ' + b.title); b.style.cssText = `left:${s.x * 100}%;top:${s.y * 100}%;width:${s.w * 100}%;height:${s.h * 100}%`; sheet.append(b); } panel(c); mark(c); if (p.nr) goto(p); if (car.src && car.sheets.length > 1) rest(c, car, root);
    }).catch(() => { delete p.data[k]; if (p.el === root) side.replaceChildren(el('p', 'warn', 'Die Nummern konnten nicht gelesen werden. Die Zeichnung kannst du trotzdem ansehen.')); });
  }
  function goto(p) { const L = [...p.stage.querySelectorAll('[data-nr]')]; L.forEach(b => b.classList.toggle('on', b.dataset.nr === p.nr)); const b = L.find(b => b.dataset.nr === p.nr); if (!b) return; if (p.z < 2.2) p.zoom(2.5); p.stage.scrollTo({ left: b.offsetLeft - p.stage.clientWidth / 2, top: b.offsetTop - p.stage.clientHeight / 2 }); }

  const andere = p => { const D = new Set(p.d.parts.map(x => x.nr)), out = []; (p.alle || []).forEach((d, i) => { if (d && d !== p.d) for (const x of d.parts) if (!D.has(x.nr)) { D.add(x.nr); out.push({ i, x, b: p.cars[p.car].sheets[i].n }); } }); return out; };
  function rest(c, car, root) {   // eigene Zeichnungen: alle Blaetter liegen auf dem PC, also gleich mitladen
    const p = c.plan; Promise.all(car.sheets.map(s => p.data[car.id + '-' + s.id] ||= api('/blatt', { b: p.brand, id: car.id, s: s.id }))).then(A => { if (p.el !== root) return; p.alle = A; if (!p.nr) p.list?.(); else mark(c); }).catch(() => { });
  }
  function panel(c) {   // rechts: Teileliste oder das gewaehlte Teil
    const p = c.plan, s = p.side; if (p.nr) return part(c); const i = el('input'), L = el('div', 'liste'); i.type = 'search'; i.placeholder = 'Teil oder Nummer, z. B. Querlenker'; i.setAttribute('aria-label', 'Teil in dieser Zeichnung suchen'); i.value = p.f || ''; const h = el('div', 'da-zeile'), nb = p.nurBtn = btn('Nur Teile, die es gibt', () => { p.nur = !p.nur; list(); }), hz = p.daText = el('span', 'mt'); h.append(nb, hz); const sp = p.spender = btn('', () => { c.view = 'modell'; render(); $('model').scrollIntoView({ block: 'start' }); }, 'wide'); sp.hidden = true;
    const list = () => { p.f = i.value; const w = WORTE.teile(i.value), da = x => WORTE.drin({ title: x.nr + ' ' + x.n + ' ' + (x.en || '') }, w), X = p.d.parts.filter(da); L.replaceChildren(...X.map(x => { const b = btn('', () => pick(c, x.nr, true)); b.dataset.teil = x.nr; b.append(el('b', '', x.nr), el('span', '', x.n || 'Ohne Namen'), el('em')); return b; })); const O = w.length || p.nur ? andere(p).filter(o => da(o.x)) : [];
      if (!X.length) L.append(el('p', 'mt', O.length ? 'Auf diesem Blatt nicht dabei.' : 'Kein Teil mit diesem Namen gefunden.' + (p.alle?.length ? '' : ' Schau auch auf den anderen Blättern.')));
      if (O.length) L.append(el('h4', '', 'Auf anderen Blättern'), ...O.map(o => { const b = btn('', () => { p.sheet = o.i; p.nr = o.x.nr; build(c); render(); }); b.dataset.teil = o.x.nr; const s = el('span', '', o.x.n || 'Ohne Namen'); s.append(el('small', '', o.b)); b.append(el('b', '', o.x.nr), s, el('em')); return b; })); mark(c); }; p.list = list;
    i.oninput = list; s.replaceChildren(el('h3', '', 'Teil auswählen'), el('p', 'mt', 'Tippe in der Zeichnung auf eine Nummer oder suche hier. Grün: Angebot gefunden. Blau: Normteil oder Ersatz von anderen Marken. Lila: Druckvorlage gefunden. Rot: nur ausverkauft gefunden. Gelb: noch nichts dabei, antippen sucht gezielt.'), i, h, sp, L); list();
  }
  // Welche Teile stehen schon in den Treffern? Gruen: Angebot, rot: nur ausverkauft gefunden, gelb: noch nichts
  const roh = s => s.replace(/[^A-Z0-9]/g, '');
  function angebote(c) {
    const ix = new Map(), all = [...c.items.values()]; for (const r of done.values()) all.push(...r.items.values());
    const put = (k, it) => { if (!/\d{3}/.test(k)) return; const L = ix.get(k); L ? L.add(it) : ix.set(k, new Set([it])); };
    for (const it of all) { if (/^(?:ich |wir )?(?:suche|gesucht|kaufe|ankauf)\b/i.test(it.title.trim()) || it.j?.why === "Gesuch") continue; const W = it.w ||= (it.title + ' ' + (it.desc || '') + ' ' + it.url.replace(/^https:\/\/[^\/]+/, '')).toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean); W.forEach((w, i) => { put(w, it); if (i) put(W[i - 1] + w, it); if (/^(?:TRX|TRA|LRP)\d/.test(w)) put(w.slice(3), it); }); }
    const M = new Map(), rang = i => (i.stock === false ? 2 : 0) + (i.shop ? 0 : 1);
    return nr => { if (!M.has(nr)) { const k = roh(nr.toUpperCase()), S = new Set([k, gt(k), k.replace(/^ARA(?=\d|C\d)/, 'AR')].flatMap(k => [...ix.get(k) || []])); M.set(nr, [...S].filter(i => same(i, nr, c)).sort((a, z) => rang(a) - rang(z) || (a.price ?? 1e9) - (z.price ?? 1e9))[0] || null); } return M.get(nr); };
  }
  // Schrauben, Muttern und Lager in Normgroesse gibt es ueberall; Reifen, Felgen und Klammern passen oft von anderen Marken
  function norm(x) {
    if (x.alt) return x.alt; const n = x.n || '', z = s => s.replace(',', '.'); let m;
    if (/kugellager/i.test(n) && (m = n.match(/(\d+(?:[.,]\d+)?) ?x ?(\d+(?:[.,]\d+)?) ?x ?(\d+(?:[.,]\d+)?)/))) return 'kugellager ' + m.slice(1).map(z).join('x');
    if ((m = n.match(/(?:^|[^\dx.,])M?([2-6](?:[.,][56])?) ?x ?(\d{1,2})(?: ?mm)?(?![\dx.,])/i)) && /schraube|gewindestift/i.test(n) && !/achs|schwingen|kugel|ansatz|bund|set\b|satz/i.test(n)) return (/maden|gewindestift/i.test(n) ? 'madenschraube' : 'm' + z(m[1]) + 'x' + m[2] + ' ' + (/senk/i.test(n) ? 'senkkopfschraube' : /zylinder|inbus/i.test(n) ? 'zylinderkopfschraube' : /schneid|blech/i.test(n) ? 'blechschraube' : 'linsenkopfschraube')) + (/maden|gewindestift/i.test(n) ? ' m' + z(m[1]) + 'x' + m[2] : '');
    if (/stoppmutter/i.test(n) && !/flansch|flanged|alu|rad/i.test(n) && (m = n.match(/\bM?([2-5](?:[.,]5)?)(?: ?mm)?\b/i))) return 'stoppmutter m' + z(m[1]); return '';
  }
  function spender(c) {   // ganze gebrauchte Modelle: oft billiger als einzelne Teile
    const p = c.plan, b = p.spender; if (!b) return; const G = [...c.items.values()].filter(i => i.fit?.g === 'fz' && !i.shop && i.price > 5).sort((a, z) => a.price - z.price); b.hidden = !G.length;
    if (G.length) b.textContent = (G.length === 1 ? 'Als Teilespender: 1 gebrauchtes Modell für ' : 'Als Teilespender: ' + G.length + ' gebrauchte Modelle ab ') + eur(G[0].price);
  }
  function ganze(c, x) {   // Teil nirgends lieferbar: gebrauchte ganze Modelle zeigen, in denen es steckt
    const G = [...c.items.values()].filter(i => i.fit?.g === 'fz' && !i.shop && i.price > 5 && (x.kin || !c.fm.m.nums || !i.fit.lv)).sort((a, z) => a.price - z.price).slice(0, 3); if (!G.length) return null;
    const b = el('div', 'ganze'), g = el('div', 'cards'); g.append(...G.map(i => card(i))); b.append(el('h4', '', 'Gebrauchtes Modell als Teilespender'), el('p', 'mt', 'Einzeln gibt es das Teil gerade nicht. Frag vor dem Kauf nach, ob es dran und heil ist.'), g); return b;
  }
  const echt = a => /^(?:m\d|kugellager|stoppmutter|madenschraube)/.test(a);
  // Druckvorlagen zum Teil: einmal je Modell holen, Zuordnung ueber den Teilenamen
  function vorlagen(c) { const p = c.plan; if (p.dr) return; p.dr = { teile: {}, art: [] }; fetch('api/druckteile?q=' + encodeURIComponent(MODELLE.name(c.fm))).then(r => r.json()).then(r => { p.dr = { teile: r.teile || {}, art: (r.art || []).map(([k, s, w]) => [k, new RegExp(s), w]) }; if (!p.d || !p.el) return; mark(c); if (p.nr) part(c); }).catch(() => {}); }
  const druckArt = (p, x) => { const n = (x.n || '').toLowerCase(), a = n && p.dr?.art.find(r => r[1].test(n)); return a && a[0] !== 'nix' ? a : null; };
  const vorlage = (p, x) => { const a = druckArt(p, x); return a && (p.dr.teile[a[0]] || []).some(i => i.lv > 1); };
  function druckBox(c, x) {
    const p = c.plan, a = druckArt(p, x); if (!a) return null; const L = p.dr.teile[a[0]] || [], own = L.filter(i => i.lv > 1), Z = (own.length ? own : L).slice(0, 4), b = el('div', 'druckbox'), nm = MODELLE.name(c.fm); b.append(el('h4', '', 'Selber drucken'));
    if (!Z.length) { const q = encodeURIComponent(nm + ' ' + a[2]); b.append(el('p', 'mt', 'Keine Vorlage für dein Modell im Verzeichnis.')); const l = el('div', 'links'); l.append(link(el('a', '', 'Bei Yeggi suchen'), 'https://www.yeggi.com/q/' + q + '/'), link(el('a', '', 'Bei Thingiverse suchen'), 'https://www.thingiverse.com/search?type=things&q=' + q)); b.append(l); return b; }
    b.append(el('p', 'mt', own.length ? 'Vorlagen für ' + nm + ', ausgewählt nach dem Namen. Prüfe Bild und Maße, bevor du druckst.' : 'Für dein Modell gibt es keine Vorlage. Diese sind allgemein gehalten, Maße unbedingt vergleichen.'));
    for (const i of Z) { const l = link(el('a', 'vorl'), i.u); if (/^https:/.test(i.i)) { const m = el('img'); m.loading = 'lazy'; m.alt = ''; m.src = i.i; m.onerror = () => m.remove(); l.append(m); } const s = el('span', '', i.t); s.append(el('small', '', (i.p ? 'Kostenpflichtig' : 'Kostenlos') + ' · ' + i.w.toLocaleString('de-DE') + ' Downloads')); l.append(s); b.append(l); }
    if (Z[0].tipp) b.append(el('p', 'mt', Z[0].tipp)); return b;
  }
  function mark(c) {
    const p = c.plan; if (!p?.d || !p.el) return; vorlagen(c); const A = angebote(c); let n = 0; p.marked = Date.now();
    const T = new Map(); for (const x of [...p.d.parts, ...(p.alle ? andere(p).map(o => o.x) : [])]) T.set(x.nr, x); const da = nr => { const a = A(nr); return !!a && a.stock !== false; }, nt = nr => !da(nr) && T.has(nr) ? norm(T.get(nr)) : '', dr = nr => !da(nr) && !nt(nr) && T.has(nr) && vorlage(p, T.get(nr)); let e = 0, v = 0;
    for (const nr of T.keys()) if (da(nr)) n++; else if (nt(nr)) e++; else if (dr(nr)) v++;
    p.stage.querySelectorAll('[data-nr]').forEach(b => { const a = A(b.dataset.nr); b.classList.toggle('da', !!a && a.stock !== false); b.classList.toggle('aus', !!a && a.stock === false && !nt(b.dataset.nr)); b.classList.toggle('norm', !!nt(b.dataset.nr)); b.classList.toggle('dr', !!dr(b.dataset.nr)); });
    p.side.querySelectorAll('[data-teil]').forEach(b => { const a = A(b.dataset.teil), e = b.lastChild, s = nt(b.dataset.teil), v = dr(b.dataset.teil); e.className = v ? 'dr' : s ? 'norm' : a ? a.stock === false ? 'aus' : 'da' : ''; e.textContent = v ? 'Selber drucken' : s ? echt(s) ? 'Normteil' : 'Ersatz möglich' : !a ? '' : a.stock === false ? 'ausverkauft' : a.price ? eur(a.price) : 'Angebot'; b.hidden = !!p.nur && !s && !v && !da(b.dataset.teil); });
    if (p.nurBtn) { p.nurBtn.setAttribute('aria-pressed', String(!!p.nur)); p.nurBtn.classList.toggle('on', !!p.nur); 
      p.daText.textContent = n + ' von ' + T.size + ' Teilen mit Angebot' + (e ? ', ' + e + ' weitere als Norm- oder Ersatzteil' : '') + (v ? ', ' + v + ' zum Selberdrucken' : '') + (c.run ? ', Suche läuft …' : ''); }
    spender(c); (p.alle || []).forEach((d, i) => { const e = p.el.querySelector('[data-blatt="' + i + '"] i'); if (e) { const z = d.parts.filter(x => { const a = A(x.nr); return a && a.stock !== false; }).length; e.textContent = z ? ' ' + z : ''; } });
  }
  function remark(c) { const p = c.plan; if (!p?.d || p.mt) return; const run = c.run, was = p.marked || 0; if (!run && p.fertig === c.items.size) return; if (!run) p.fertig = c.items.size; p.mt = setTimeout(() => { p.mt = 0; mark(c); if (c.run !== run) remark(c); }, Math.max(60, 900 - (Date.now() - was))); }
  function pick(c, nr, jump) { const p = c.plan; p.nr = nr; p.stage.querySelectorAll('[data-nr]').forEach(b => b.classList.toggle('on', b.dataset.nr === nr)); if (jump) goto(p); part(c); if (!jump && innerWidth <= 900) p.side.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  const gt = nr => { const m = nr.match(/^SPH0000(\d\d)$/); return m && +m[1] > 0 && +m[1] < 68 ? 'GT0000' + m[1] : ''; };   // GooSky: im Handel GT statt SPH
  const same = (it, nr, c) => gt(nr) && gleich(it, gt(nr), c) || gleich(it, nr, c), gleich = (it, nr, c) => {   // Anzeige muss genau diese Nummer nennen
    const t = (it.title + ' ' + (it.desc || '') + ' ' + it.url.replace(/^https:\/\/[^\/]+/, '')).toUpperCase(), k = nr.replace(/-/g, '~').replace(/^([A-Z]{2,4})~?(?=\d)/, '$1~').replace(/^ARA(?=~|C\d)/, 'ARA?').replace(/~/g, '[- ]?');
    if (!new RegExp('(?:^|[^0-9A-Z]|TRX|TRA)' + k + '(?![0-9A-Z]|[.,]\\d|-\\d| ?(?:KV|MAH|MM|RPM|LM|LUMEN|U/MIN)\\b)').test(t)) return false; if (/^(?:19|20)\d\d$/.test(nr) && !new RegExp('(?:TRX|TRA|TRAXXAS|#|NR\\.?|ART\\.?)[ :-]*' + nr).test(t)) return false;   // Jahreszahl, keine Teilenummer
    return /^[A-Z]/.test(nr) || RC.norm(t).includes(RC.norm(c.fm.m.n).trim().split(' ')[0]) || /TR[XA]\d/.test(t);
  };
  function hole(fm, nr, cb) {   // genau diese Teilenummer ueberall suchen; cb() bei neuen Treffern, cb(true/false) am Ende
    const b = fm.m.n.split(' ')[0], id = b + nr, r = { items: new Map(), run: true }, q = b + ' ' + nr, src = ['ka', 'vinted', ...SHOPS_NR], c = { fm }; done.set(id, r);
    const E = new EventSource('api/search?' + new URLSearchParams({ q, shopq: nr, area: 'auto' === fm.m.a ? 'auto' : fm.m.a, plz: '', km: '', min: '', max: '', ship: 1, known: 1, model: fm.m.nums ? fm.m.n : '', nr: fm.m.nums ? nr : '', src: src.join() }) + '&x=' + encodeURIComponent(/^ARA/.test(nr) ? nr.replace('ARA', 'AR') : q));
    E.onmessage = e => { const d = JSON.parse(e.data); for (const it of d.items || []) { if (!/^https:\/\//.test(it.url || '')) continue; it.src = d.src; it.key = it.src + ':' + it.id; it.shop = !!SHOP[it.src]; if (r.items.has(it.key) || !same(it, nr, c)) continue; it.nr = []; it.j = { ...RC.judge(it, { q: '', area: '', type: '', spec: {} }), why: '', miss: [] }; r.items.set(it.key, it); } cb(); };
    const end = ok => { E.close(); r.run = false; r.ab = !ok; if (!ok) done.delete(id); cb(ok); }; E.addEventListener('done', () => end(true)); E.onerror = () => end(false); return { r, es: E };
  }
  function part(c) {
    const p = c.plan, nr = p.nr, x = [p.d, ...(p.alle || [])].flatMap(d => d.parts).find(y => y.nr === nr) || { nr, n: '' }, b = c.fm.m.n.split(' ')[0], id = b + nr; es?.close(); es = null; let r = done.get(id);
    const draw = () => {
      if (p.nr !== nr) return; const L = [...r.items.values()].sort((a, z) => a.shop - z.shop || (a.stock === false) - (z.stock === false) || (a.price ?? 1e9) - (z.price ?? 1e9)), g = el('div', 'cards'); g.append(...L.slice(0, 30).map(i => card(i)));
      const h = x.n.replace(/\([^)]*\)|\b[\dx.,]+mm\b/g, ' ').replace(/\s+/g, ' ').trim().split(' ').find(w => /^[A-ZÄÖÜ][a-zäöüß-]{4,}/.test(w) && !/^(?:Stück|Vorne|Hinten|Schwarz|Verstärkt|Stahl)$/.test(w));
      p.side.replaceChildren(btn('Zurück zur Teileliste', () => { p.nr = ''; es?.close(); p.stage.querySelectorAll('.on').forEach(b => b.classList.remove('on')); panel(c); }, 'wide quiet'), el('p', 'mt', b + ' ' + nr + (gt(nr) ? ', im Handel ' + gt(nr) : '')), el('h3', '', x.n || 'Teil ' + nr), el('p', '', (r.run ? 'Angebote werden gesucht … ' : '') + (L.length ? L.length + (L.length === 1 ? ' Angebot' : ' Angebote') + ' mit genau dieser Nummer.' : r.run ? '' : r.ab ? 'Die Suche wurde unterbrochen. Tippe das Teil gleich noch einmal an.' : 'Gerade kein Angebot mit genau dieser Nummer.')), g);
      if (x.kin) p.side.children[2].after(el('p', 'mt', 'Der Rebel BX (Verbrenner) hat hier dieselbe Teilenummer.'));
      const na = norm(x); if (na) p.side.append(btn((echt(na) ? 'Als Normteil suchen: ' : 'Ersatz von anderen Marken suchen: ') + na, () => { $('q').value = na; S.type = ''; draw0(); start(read()); scrollTo(0, 0); }, 'wide'));
      const gz = !na && !r.run && !r.ab && !L.some(i => i.stock !== false) && ganze(c, x); if (gz) p.side.append(gz);
      const db = druckBox(c, x); const eb = el('div', 'links'), eq = 'https://www.ebay.de/sch/i.html?_nkw=' + encodeURIComponent(b + ' ' + (gt(nr) || nr)); eb.style.marginTop = '12px'; const fmN = MODELLE.name(c.fm); eb.append(LISTE.knopf(fmN, nr, x.n, r, draw), link(el('a', '', 'Bei eBay suchen'), eq), link(el('a', '', 'eBay weltweit'), eq + '&LH_PrefLoc=2')); p.side.append(eb);
      if (db) p.side.append(db); if (h) p.side.append(btn('Alle Angebote für „' + MODELLE.name(c.fm) + ' ' + h + '“', () => { $('q').value = MODELLE.name(c.fm) + ' ' + h; S.type = ''; draw0(); start(read()); scrollTo(0, 0); }, 'wide'));
    };
    const draw0 = () => window.draw(); if (r && !r.run) return draw();
    r = done.get(id) || {}; const s = hole(c.fm, nr, ok => { if (ok != null) mark(c); draw(); }); r = s.r; es = s.es; draw();
  }
  return { load, teaser, show, open, pick, same, hole, norm };
})();
