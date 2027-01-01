'use strict';
/* Modelle und was dazu passt. Daten nur, wenn sie am 30.12.2026 in Shop-Beschreibungen standen; sonst zaehlt allein der Modellname in der Anzeige.
   cells = Zellen des Akkus, two = auch zwei Akkus mit halber Zellenzahl, mah = sinnvoller Bereich, hex = Radmitnehmer in mm, std = Servo in Standardgroesse, prop = Luftschraube
   v = Versionen: [Name, Erkennung, abweichende Daten] */
var MODELLE = (function () {
  var W2 = ['2WD', /\b2 ?wd\b/, {}], W4 = ['4x4', /\b4 ?(?:x ?4|wd)\b/, {}], BIG = [3000, 8500];
  function S(n, d) { return [n + 'S', new RegExp('\\b(?:' + n + ' ?s|' + d.alt + ')\\b'), d]; }
  // Arrma 3S-Baureihe: heisst auch Mega oder 223S; Granite und Vorteks gibt es nur so. Grom ist die kleine Baureihe und heisst ebenfalls Mega/223S
  function A3(d, mehr) { return ['3S', new RegExp('\\b3 ?s\\b|^(?!.*\\bgrom\\b).*\\b(?:mega|223 ?s)\\b' + (mehr ? '|^(?!.*\\b(?:grom|kraton|outcast|notorious|talion|mojave)\\b).*\\b(?:' + mehr.slice(1) + ')\\b' : '')), d]; }
  var A = 'auto', F = 'flug', L = [
    { n: 'Traxxas Slash', s: 'slash', a: A, re: /\bslash\b/, not: /maxx ?slash|mini ?slash|m1x16/, scale: 10, hex: 12, std: 1, cells: [2, 3], mah: BIG, v: [W2, W4] },
    { n: 'Traxxas Maxx Slash', s: 'maxx slash', a: A, re: /maxx ?slash/, scale: 8, cells: [6, 6], two: 1, mah: BIG },
    { n: 'Traxxas Mini Slash', s: 'mini slash', a: A, re: /mini ?slash|\bslash\b.* m1x16|m1x16 .*\bslash\b/, scale: 16, cells: [2, 2], mah: [1800, 5000] },
    { n: 'Traxxas Rustler', s: 'rustler', a: A, re: /\brustler\b/, not: /mini ?rustler/, scale: 10, v: [W2, ['4x4', W4[1], { cells: [2, 3], mah: BIG, std: 1 }]] },
    { n: 'Traxxas Stampede', s: 'stampede', a: A, re: /\bstampede\b/, not: /mini ?stampede/, scale: 10, v: [W2, ['4x4', W4[1], { cells: [2, 3], mah: BIG, std: 1 }]] },
    { n: 'Traxxas X-Maxx', s: 'x-maxx', a: A, re: /\bx ?maxx\b/, scale: 7, hex: 24, cells: [6, 8], two: 1, mah: [4000, 9000] },
    { n: 'Traxxas Mini XRT', s: 'mini xrt', a: A, re: /\bmini ?xrt\b/, scale: 16 },
    { n: 'Traxxas XRT', s: 'xrt', a: A, re: /(?<!\bmini ?)\bxrt\b/, scale: 7 },
    { n: 'Traxxas Sledge', s: 'sledge', a: A, re: /\bsledge\b/, scale: 8, cells: [6, 6], two: 1, mah: BIG },
    { n: 'Traxxas TRX-4M', s: 'trx-4m', a: A, re: /\btrx ?4 ?m\b/, scale: 18, cells: [2, 2], mah: [500, 1100] },
    { n: 'Traxxas TRX-4', s: 'trx-4', a: A, re: /\btrx ?4\b/, not: /\btrx ?4 ?m\b/, scale: 10, hex: 12, std: 1, cells: [2, 3], mah: BIG },
    { n: 'Traxxas E-Revo', s: 'e-revo', a: A, re: /\be ?revo\b/, v: [['1:16', /m1x16|\bmini\b/, { scale: 16, cells: [2, 3], mah: [1000, 3600] }], ['1:10', /m1x10|\b2\.0\b/, { scale: 10 }]] },
    { n: 'Traxxas Maxx', s: 'maxx', a: A, re: /\bmaxx\b/, not: /x ?maxx|t ?maxx|e ?maxx|mini ?maxx|maxx ?slash/, scale: 10 },
    { n: 'Arrma Kraton', s: 'kraton', a: A, re: /\bkraton\b/, v: [S(4, { alt: 'm1x10', cells: [4, 4], hex: 17, mah: BIG, scale: 10 }), S(6, { alt: 'm1x8', cells: [6, 6], two: 1, hex: 17, mah: BIG, scale: 8 }), S(8, { alt: 'm1x5', cells: [8, 8], two: 1, mah: BIG, scale: 5 })] },
    { n: 'Arrma Outcast', s: 'outcast', a: A, re: /\boutcast\b/, v: [S(4, { alt: 'm1x10', cells: [4, 4], hex: 17, mah: BIG, scale: 10 }), S(6, { alt: 'm1x8', scale: 8 }), S(8, { alt: 'm1x5', cells: [8, 8], two: 1, mah: BIG, scale: 5 })] },
    { n: 'Arrma Typhon', s: 'typhon', a: A, re: /\btyphon\b/, v: [['Grom', /\bgrom\b|m1x18/, { cells: [2, 2], mah: [900, 2200], scale: 18 }], A3({}, '|granite|vorteks'), S(6, { alt: 'm1x8|talion', cells: [6, 6], two: 1, mah: BIG, scale: 8 })] },
    { n: 'Arrma Infraction', s: 'infraction', a: A, re: /\binfraction\b/, v: [['Grom', /\bgrom\b|m1x12/, { cells: [3, 3], hex: 12, mah: [1000, 2200], scale: 12 }], A3({}), S(6, { alt: 'm1x7', cells: [6, 6], two: 1, mah: BIG, scale: 7 })] },
    { n: 'Arrma Granite', s: 'granite', a: A, re: /\bgranite\b/, nix: /\bgrom\b/, scale: 10, hex: 14, cells: [2, 3], mah: BIG },
    { n: 'Arrma Senton', s: 'senton', a: A, re: /\bsenton\b/, v: [A3({ scale: 10, cells: [2, 3], mah: BIG }, '|granite|vorteks|big ?rock'), S(6, { alt: 'm1x8|talion', cells: [6, 6], two: 1, mah: BIG, scale: 8 })] },
    { n: 'Arrma Big Rock', s: 'big rock', a: A, re: /\bbig ?rock\b/, v: [A3({ scale: 10, hex: 14, cells: [2, 3], mah: BIG }, '|granite|vorteks|senton'), S(6, { alt: 'm1x7', cells: [4, 6], two: 1, mah: BIG, scale: 7 })] },
    { n: 'Arrma Mojave', s: 'mojave', a: A, re: /\bmojave\b/, v: [['Grom', /\bgrom\b|m1x1[68]/, { cells: [2, 3], mah: [900, 2500], scale: 16 }], S(4, { alt: 'm1x8', cells: [3, 4], mah: BIG, scale: 8 }), S(6, { alt: 'm1x7', cells: [4, 6], two: 1, mah: BIG, scale: 7 })] },
    { n: 'Arrma Quake', s: 'quake', a: A, re: /\bquake\b/, nix: /\bgrom\b/, v: [A3({ scale: 10 }, '|gorgon|m1x10'), S(4, { alt: 'm1x8', scale: 8 })] },
    { n: 'Arrma Gorgon', s: 'gorgon', a: A, re: /\bgorgon\b/, nix: /\bgrom\b/, scale: 10 },
    { n: 'Team Corally Punisher', s: 'corally punisher', a: A, stk: 1, mz: /\bpunisher\b/i, re: /^(?!.*\bftx\b).*\bpunisher\b/, nix: /punisher ?design|printed punisher/, v: [['6S', /\b6 ?s\b|\bxp\b|m1x8|\b(?:kronos|shogun|muraco)\b/, { scale: 8, mz: /punisher xp/i }], ['4S', /\b4 ?s\b|\b(?:punisher|kagama) 4\b(?! ?(?:st|pcs|x))|m1x10/, { scale: 10, mz: /punisher 4/i }], ['XD', /\bxd\b|m1x12|\bfurago\b/, { scale: 12, mz: /1\/12/ }]] },
    { n: 'Team Corally Kagama', s: 'corally kagama', a: A, stk: 1, mz: /\bkagama\b/i, re: /\bkagama\b/, nix: /kagama ?design|printed kagama/, v: [['6S', /\b6 ?s\b|\bxp\b|m1x8|\b(?:kronos|shogun|muraco)\b/, { scale: 8, mz: /kagama xp/i }], ['4S', /\b4 ?s\b|\b(?:punisher|kagama) 4\b(?! ?(?:st|pcs|x))|m1x10/, { scale: 10, mz: /kagama 4/i }]] },
    { n: 'Axial SCX10', s: 'scx10', a: A, re: /\bscx ?10\b/, scale: 10, hex: 12, cells: [2, 3], mah: [2200, 6000] },
    { n: 'Axial SCX24', s: 'scx24', a: A, re: /\bscx ?24\b/, scale: 24, cells: [2, 2], mah: [250, 600] },
    { n: 'LRP S8 Rebel BXe', s: 'rebel bxe', a: A, re: /\b(?:s8 ?rebel|rebel ?bxe?|lrp\b.*\brebel|rebel\b.*\b(?:bxe?|lrp))\b/, nix: /\brebel ?8\b|\bxms\b|\basuga\b/, scale: 8, cells: [4, 4], two: 1, mah: BIG, qs: ['lrp rebel', 'rebel bx', 's8 rebel ersatzteile', 'lipo 2s 5000 hardcase'], shopq: 'lrp rebel',
      nums: '124054 124057 124063 133001 133002 133003 133004 133005 133007 133008 133009 133013 133015 133021 133022 133030 133031 133032 133033 133035 133037 133038 133039 133040 133041 133043 133044 133045 133046 133047 133048 133049 133053 133054 133055 133059 133060 133061 133062 133063 133064 133065 133069 133070 133071 133072 133073 133074 133075 133076 133077 133078 133081 133084 133085 133086 133088 133089 133090 133101 133102 133103 133104 133105 133109 133111 133112 133115 133117 133118 133121 133122 133123 133124 133126 133128 133161 133162 133163 133164 133170 133171 133173 133177 133181 133182 133183 133184 133185 133187 133188 133189 133190 133191 133192 133193 133194 133195 133196 133197 133198 133199 133501 133502 133503 133504'.split(' '),
      like: function (t) { return /\bbxe\b/.test(t) ? [0] : /\bbx3\b/.test(t) ? [1, 'Nennt den neueren BX3. Ob das Teil passt, ist nicht belegt, bitte die Nummer vergleichen.', 'Rebel BX3 (Verbrenner). Welche Teile gleich sind, ist nicht belegt.'] : /\bbx\b/.test(t) ? [1, 'Nennt den Rebel BX (Verbrenner). Rund zwei Drittel der Teile sind gleich, bitte die Nummer vergleichen.', 'Rebel BX (Verbrenner), möglicher Teilespender: 71 der 106 Teile haben dieselbe Nummer.'] : /\btx\b|truggy/.test(t) ? null : [1, 'Version nicht genannt. Bitte die Nummer mit der Zeichnung vergleichen.', 'Version nicht genannt. Bitte nachfragen, ob es ein BXe ist.']; } },
    { n: 'Losi Mini LMT', s: 'mini lmt', a: A, re: /\bmini lmt\b/, scale: 18 },
    { n: 'Losi LMT', s: 'lmt', a: A, re: /\blmt\b/, not: /mini lmt/, nix: /lehner|torqstar|motoren ?technik/, scale: 8 },
    { n: 'Losi Mini-T', s: 'mini-t', a: A, re: /\bmini ?t\b/, scale: 18, cells: [2, 2], mah: [600, 1200] },
    { n: 'Tamiya TT-02', s: 'tt-02', a: A, re: /\btt ?02\w*\b/, scale: 10, hex: 12, cells: [2, 2], mah: [2400, 6500] },
    { n: 'Multiplex EasyStar', s: 'easystar', a: F, re: /\beasy ?star\b/, cells: [3, 3], mah: [1800, 2700], v: [['3', /\beasy ?star 3\b/, { prop: '7x6' }], ['II', /\beasy ?star (?:ii|2)\b/, {}]] },
    { n: 'Multiplex EasyGlider', s: 'easyglider', a: F, re: /\beasy ?glider\b/, cells: [3, 3], mah: [1800, 2700], prop: '9x6', v: [['4', /\beasy ?glider 4\b/, {}], ['PRO', /\beasy ?glider pro\b/, {}]] },
    { n: 'Multiplex RaceWulf', s: 'racewulf', a: F, re: /\brace ?wulf\b/ },
    { n: 'Multiplex FunWing', s: 'funwing', a: F, re: /\bfun ?wing\b/ },
    { n: 'Multiplex Antaris', s: 'antaris', a: F, re: /\bantaris\b/ },
    { n: 'Multiplex FunCub XL', s: 'funcub xl', a: F, re: /\bfun ?cub xl\b/, cells: [6, 6], mah: [3000, 5200], prop: '15x8' },
    { n: 'Multiplex FunCub NG', s: 'funcub ng', a: F, re: /\bfun ?cub ng\b/, near: [/\bfun ?cub\b(?! ?(?:xl|ng)\b)/, 'Nennt nur „FunCub“ ohne NG. Bitte prüfen.'] },
    { n: 'Multiplex FunCub', s: 'funcub', a: F, re: /\bfun ?cub\b(?! ?(?:xl|ng)\b)/, not: /\bfun ?cub xl\b/, near: [/\bfun ?cub ng\b/, 'Ist für den FunCub NG. Ob es bei deinem passt, bitte prüfen.'] },
    { n: 'Volantex Phoenix 2400', s: 'phoenix 2400', a: F, re: /\bphoenix(?: v\d)? ?2400\b/ },
    { n: 'Multiplex Heron', s: 'heron', a: F, re: /\bheron\b/, cells: [3, 3], mah: [1800, 2700], prop: '12x6' },
    { n: 'Multiplex FunRay', s: 'funray', a: F, re: /\bfun ?ray\b/, cells: [3, 3], mah: [2600, 4000], prop: '11x7' },
    { n: 'Multiplex Lentus', s: 'lentus', a: F, re: /\blentus\b/, cells: [3, 4], mah: [2200, 3300], prop: '11x7' },
    { n: 'Multiplex Solius', s: 'solius', a: F, re: /\bsolius\b/, cells: [3, 3], mah: [1800, 2700] },
    { n: 'E-flite Timber 1.5 m', s: 'timber', a: F, re: /\btimber\b/, nix: /\bumx\b|timber x|\b(?:turbo|super|night|twin)\b|volvo|truck|\b(?:1\.2|1\.7|2\.0) ?m\b/, cells: [3, 4], mah: [2200, 5000] },
    { n: 'E-flite Apprentice STS', s: 'apprentice', a: F, re: /\bapprentice\b/, nix: /700 ?mm|\bstol\b/, cells: [3, 3], mah: [2600, 4200] },
    { n: 'HobbyZone AeroScout', s: 'aeroscout', a: F, re: /\baero ?scout\b/, nix: /\bmini\b/, cells: [3, 3], mah: [1300, 2600] }
  ];
  var ORDER = { auto: ['akku', 'lader', 'reifen', 'karo', 'motor', 'esc', 'servo', 'antrieb', 'funk', 'zub'], flug: ['akku', 'lader', 'prop', 'motor', 'esc', 'servo', 'zelle', 'fahrwerk', 'funk', 'zub'], heli: ['akku', 'lader', 'rotor', 'kopf', 'heck', 'haube', 'antrieb', 'motor', 'esc', 'servo', 'funk', 'zub'] };
  var BRAND = /^(?:traxxas|arrma|losi|tamiya|axial|multiplex|mpx|e|flite|eflite|hobbyzone|hpi|kyosho|reely|carson|absima|ftx|maverick|redcat|graupner|robbe|freewing|fms|team|associated|horizon|hobby|vxl|blx|brushless|rtr|rr|bk|pnp|bnf|neu)$/;

  // ---- Datenbank aller Modelle (katalog.js) ----
  var IX = null, ALIAS = { asso: 'teamassociated', associated: 'teamassociated', mpx: 'multiplex', fg: 'fgmodellsport', corally: 'teamcorally', durango: 'teamdurango', trex: 'align', goblin: 'sab', omp: 'omphobby', schluter: 'schlueter', hotbodies: 'hbracing' };
  var GENERIC = /^(?:monster ?truck|short ?course|stadium ?truck|street ?truck|off ?road buggy|touring car|formula 1|competition|crossline|sportsline|easy trainer|trainer ?\d*|flugzeug|hubschrauber|desert truck|rock ?crawler|warrior|extreme|classic|electric|mustang|spitfire|corsair|racing|brushless|brushed)$/;
  function J(x) { return RC.norm(x).replace(/[^a-z0-9]/g, ''); }
  function index() {
    if (IX) return IX; IX = { key: {}, brand: {}, nr: {}, all: [] }; var K = typeof KATALOG !== 'undefined' ? KATALOG : typeof require !== 'undefined' ? require('./katalog.js') : {}, a, b;
    for (a in K) for (b in K[a]) { var jb = J(b), B = IX.brand[jb] = IX.brand[jb] || { n: b, a: [] }; B.a.push(a);
      var da = {}; K[a][b].split('|').map(function (s) { return b === 'Team Associated' ? s.replace(/^Associated (?:RC10)?/, 'RC10') : s; }).forEach(function (s) { if (b === 'Team Associated') { var dk = J(s.split('#')[0]); if (da['$' + dk]) return; da['$' + dk] = 1; } var ok = s.slice(-1) !== '?', h = (ok ? s : s.slice(0, -1)).split('#'), v = (h[1] || '').split(';').filter(Boolean).map(function (y) { return y.split('@'); }), e = { n: h[0], b: b, a: a, v: v, ch: v.some(function (y) { return y[1]; }), ok: ok, j: J(h[0]) }; if (e.j.length < 2) return; v.forEach(function (y) { var k = y[0].toLowerCase(); if (k.length > 4) (IX.nr[k] = IX.nr[k] || []).push([e, y]); }); (Object.prototype.hasOwnProperty.call(IX.key, e.j) ? IX.key[e.j] : IX.key[e.j] = []).push(e); IX.all.push(e); }); }
    return IX;
  }
  function brands(t) { var x = index(), w = t.trim().split(' '), r = [], i, j, c; for (i = 0; i < w.length; i++) for (c = '', j = i; j < Math.min(w.length, i + 3); j++) { c += w[j]; var k = ALIAS[c] || c; if (Object.prototype.hasOwnProperty.call(x.brand, k) && r.indexOf(x.brand[k].n) < 0) r.push(x.brand[k].n); } return r; }
  function flex(n) { return RC.norm(n).replace(/\+/g, ' ').replace(/ +/g, ' ').trim().replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$& ').split(' ').map(function (x) { return x.replace(/[^a-z0-9]/g, '[. ]?'); }).join('[ +]{0,3}'); }
  function look(q) {   // laengster Modellname im Suchtext
    var x = index(), t = RC.norm(q), w = t.trim().split(' '), bs = brands(t), best = null, i, j, c;
    for (i = 0; i < w.length; i++) if (/^[a-z]{0,4}\d{5,8}[a-z]{0,2}$/.test(w[i]) && Object.prototype.hasOwnProperty.call(x.nr, w[i])) { var N = x.nr[w[i]].filter(function (o) { return !bs.length || bs.indexOf(o[0].b) >= 0; }); if (N.length && (bs.length || N.every(function (o) { return o[0].b === N[0][0].b; }))) return { j: N[0][0].j, e: N[0][0], v: N[0][1] }; }
    for (i = 0; i < w.length; i++) for (c = '', j = i; j < Math.min(w.length, i + 14); j++) {
      c += w[j].replace(/[^a-z0-9]/g, ''); if (!Object.prototype.hasOwnProperty.call(x.key, c)) continue; var nm = w.slice(i, j + 1).join(' '), pk = (nm.match(/[a-z]\d\.\d/) || [])[0], L2 = pk ? x.key[c].filter(function (e) { return RC.norm(e.n).indexOf(pk) >= 0; }) : x.key[c]; if (!L2.length) continue;   // B6.4 ist nicht B64
      if (bs.length) L2 = L2.filter(function (e) { return bs.indexOf(e.b) >= 0; });
      else if (GENERIC.test(nm) || !RC.words(nm).length || !(c.length >= 4 && /\d/.test(c) && /[a-z]/.test(c) || c.length >= 6 && RC.words(q).join('').length === c.length)) continue;
      if (!L2.length) continue; L2 = L2.slice().sort(function (a, b) { return b.ok - a.ok || !!b.ch - !!a.ch; }); if (!best || c.length > best.j.length) { best = { j: c, e: L2[0], many: L2.some(function (e) { return e.b !== L2[0].b; }) }; }
    }
    return best;
  }
  // Belegte Daten zu Modellen aus dem Verzeichnis (Herstellerangaben bei Haendlern, Stand 12/2026)
  var DATEN = { 'Blade|nanos3': { cells: [1, 1], mah: [120, 200], near: [/\bnano ?s ?2\b/, 'Ist für den Nano S2. Laut Händler passen fast alle Teile auch am S3, bitte prüfen.'] } }; ['m2v3', 'm2v3pro', 'm2v3sport'].forEach(function (k) { DATEN['OMPHobby|' + k] = { cells: [3, 3], mah: [650, 1100], rot: 434 }; });
  function entry(h, q) {
    var e = h.e, x = index(), w = RC.norm(e.n).trim().split(' '), m = { n: h.many ? q.trim() : e.b + ' ' + e.n, s: RC.norm(e.n).trim(), a: e.a, re: new RegExp('\\b' + flex(e.n) + '\\b'), own: 1, kat: 1, nr: h.many ? '' : h.v ? h.v[0] : e.v.length === 1 ? e.v[0][0] : '', ok: e.ok, j: e.j, b: e.b }, i, c;
    // "Ranger 1220": Haendler schreiben die Spannweite oft weiter hinten ("Ranger V2 PNP rot 1220mm")
    var sw = e.a === F && RC.norm(e.n).trim().match(/^(.*[a-z].*) (\d{3,4})$/); if (sw && +sw[2] >= 700 && +sw[2] <= 3500 && !/^\w ?$/.test(sw[1])) m.re = new RegExp('\\b' + flex(sw[1]) + '\\b(?: [^ ]+){0,8}? ?' + sw[2] + ' ?(?:mm)?\\b(?! ?kv| ?mah)');
    if (h.many && x.key[e.j].some(function (o) { return o.a !== e.a; })) m.a = RC.areaOf(q);
    if (!/\bmini\b/.test(m.s)) m.not = /\bmini\b/;
    if (!h.many && !(/\d/.test(e.j) && /[a-z]{3}/.test(e.j) && e.j.length > 5)) m.brand = RC.norm(e.b).trim().split(' ').filter(function (y) { return y.length > 1 && !/^(?:team|racing|hobby|model|models|rc)$/.test(y); })[0]; if (m.brand === 'omphobby') m.brand = 'omp';
    var C = (h.v ? [h.v] : e.v).map(function (y) { return y[1]; }).filter(function (y, i, a) { return y && a.indexOf(y) === i; }), rx = function (l) { return new RegExp('\\b(?:' + l.map(flex).join('|') + ')'); };
    if (C.length && !h.many) { m.chs = C; m.ch = C.join(' oder '); m.chre = new RegExp(rx(C).source + '\\b'); m.chb = new RegExp(rx(C.map(function (y) { return y.replace(/(\d)[A-Z-]+$/, '$1'); })).source + ' ?(?:pro|type|[a-z]{0,2})\\b'); }
    for (i = w.length - 1; i > 0; i--) { c = w.slice(0, i).join('').replace(/[^a-z0-9]/g, ''); if (c.length > 3 && Object.prototype.hasOwnProperty.call(x.key, c) && x.key[c].some(function (o) { return o.b === e.b; })) { m.base = w.slice(0, i).join(' '); break; } }
    if (!m.base) { for (i = 0; i < w.length - 1; i++) if (/\d/.test(w[i]) && w.slice(0, i + 1).join('').length > 4) { m.base = w.slice(0, i + 1).join(' '); break; } }
    if (m.base) for (i = 2; i <= e.n.length; i++) if (J(e.n.slice(0, i)) === J(m.base) && !/[a-z0-9]/i.test(e.n[i] || '')) { m.bn = e.n.slice(0, i); break; }
    if (m.base) m.bre = new RegExp('\\b' + flex(m.base) + '\\b'); var D = !h.many && DATEN[e.b + '|' + e.j]; if (D) for (i in D) m[i] = D[i]; return m;
  }
  function sister(t, m) {   // nennt der Titel eine laengere Schwesterversion?
    var x = index(), r = m.re.exec(t); if (!r) return ''; var w = t.slice(r.index + r[0].length).trim().split(' '), c = m.j, i, hit = ''; for (i = 0; i < Math.min(3, w.length); i++) { c += w[i].replace(/[^a-z0-9]/g, ''); if (Object.prototype.hasOwnProperty.call(x.key, c)) x.key[c].forEach(function (e) { if (e.b === m.b && e.ok && e.j !== m.j) hit = e.n; }); } if (!hit && /^(?:ii|iii|iv|v\d|evo|pro|xl|xs|mk\d?)$/.test(w[0])) hit = r[0].trim().toUpperCase() + ' ' + w[0].toUpperCase(); return hit;
  }
  function fremd(t, m) {   // hinter dem kurzen Namen steht ausdruecklich eine andere Version (MP9 statt MP777)
    var r = m.bre.exec(t), jb = J(m.base), o = sister(t, { re: m.bre, j: jb, b: m.b }), w = t.slice(r.index + r[0].length).trim().split(' ')[0]; if (o && m.j.indexOf(J(o)) !== 0) return true;
    return /^(?=.*[a-z])(?=.*\d)[a-z]{1,4}\d{1,4}[a-z]{0,3}$/.test(w) && !/^m\d$|^m1x/.test(w) && m.j.slice(jb.length).indexOf(w) !== 0 && w.indexOf(m.j.slice(jb.length)) !== 0;
  }
  function kin(f) {   // Modelle mit gleichem Namensstamm, als moegliche Teilespender
    var m = f.m, s = m.base || m.s, js = J(s); if (!m.kat || js.length < 3) return []; return index().all.filter(function (e) { return e.b === m.b && e.a === m.a && e.ok && e.j !== m.j && e.j.indexOf(js) === 0 && !/^\d/.test(e.j.slice(js.length)); }).sort(function (a, b) { return a.j.length - b.j.length; }).slice(0, 8).map(function (e) { return e.b + ' ' + e.n; });
  }
  function versionen(f) {   // Ausfuehrungen eines Modells aus dem Verzeichnis: M2 V3 -> PRO, Sport; [] wenn es keine oder zu viele gibt
    var m = f.m, g; if (!m.kat || !m.ok) return []; g = index().all.filter(function (e) { return e.ok && e.b === m.b && e.a === m.a && !/helicopter/i.test(e.n); });
    var K = g.filter(function (e) { return e.j.length > 1 && (e.j === m.j || RC.norm(m.n).indexOf(' ' + RC.norm(e.n).trim() + ' ') >= 0 && m.j.indexOf(e.j) === 0); }).sort(function (a, b) { return b.j.length - a.j.length; }), i, k, U;   // erst das Modell selbst, dann der naechstkuerzere Name
    for (i = 0; i < K.length; i++) { k = RC.norm(K[i].n).trim() + ' '; U = g.filter(function (e) { return RC.norm(e.n).trim().indexOf(k) === 0; }); if (U.length) return U.length > 4 ? [] : [K[i]].concat(U).map(function (e, n) { return { n: e.b + ' ' + e.n, kurz: n ? e.n.slice(K[i].n.length).trim() : e.n, on: e.j === m.j }; }); }
    return [];
  }
  function suggest(q, n, area) {
    q = kanon(q);     var x = index(), w = RC.norm(q).trim().split(' ').map(function (y) { return y.replace(/[^a-z0-9]/g, ''); }).filter(Boolean), jq = w.join(''), r = [], seen = {}; if (jq.length < 2) return r;
    L.forEach(function (m) { var k = J(m.n); if ((!area || m.a === area) && w.every(function (y) { return k.indexOf(y) >= 0; })) { seen[k] = 1; r.push([0, m.n]); } });
    x.all.forEach(function (e) { if (!e.ok || area && e.a !== area) return; var k = J(e.b) + e.j; if (seen[k]) return; if (k.indexOf(jq) < 0 && !w.every(function (y) { return k.indexOf(y) >= 0; })) return; seen[k] = 1; r.push([(e.j.indexOf(jq) === 0 || k.indexOf(jq) === 0 ? 1 : k.indexOf(jq) >= 0 ? 2 : 3) + e.j.length / 100, e.b + ' ' + e.n]); });
    return r.sort(function (a, b) { return a[0] - b[0]; }).slice(0, n || 8).map(function (y) { return y[1]; });
  }

  // Tippfehler: nur Woerter, die in keinem Modell- oder Markennamen vorkommen, und nur, wenn das Ergebnis ein bekanntes Modell ist
  var VOK = null;
  function vok() {
    if (VOK) return VOK; VOK = {}; var add = function (s) { RC.norm(s).split(/[^a-z]+/).forEach(function (w) { if (w.length > 3) VOK[w] = 1; }); };
    L.forEach(function (m) { add(m.n); }); index().all.forEach(function (e) { add(e.b); add(e.n); }); return VOK;
  }
  function klang(w) { return w.replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/(.)\1/g, '$1'); }
  function abstand(a, b, max) {   // Buchstabe falsch, zu viel, zu wenig oder zwei vertauscht
    if (Math.abs(a.length - b.length) > max) return 9; var p = null, c = [], i, j, n; for (j = 0; j <= b.length; j++) c[j] = j;
    for (i = 1; i <= a.length; i++) { n = [i]; for (j = 1; j <= b.length; j++) { n[j] = Math.min(c[j] + 1, n[j - 1] + 1, c[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], p[j - 2] + 1); } p = c; c = n; } return c[b.length];
  }
  var ALLTAG = /^(?:motor\w*|servos?|regler|reifen|felgen?|akkus?|lipos?|karosserie|chassis|teile?|ersatz\w*|zubehoer|kugellager|daempfer|querlenker|getriebe|differential|propeller|luftschraube|fahrwerk|ladegeraet|lader|sender|empfaenger|fernsteuerung|brushless|nitro|verbrenner|elektro|buggy|truggy|truck|crawler|rotor\w*|heckrotor|blaetter|haube|welle|ritzel|zahnrad|schrauben?|neu\w*|gebraucht\w*|defekt\w*|suche|gesucht|komplett|bausatz|flugzeug|hubschrauber|helikopter|segler|modellbau|modell\w*|hinten|vorne|links|rechts|unten|oben|carbon|plug|schwarz|weiss|blau|gruen|gelb|rot)$/;
  function tipp(q) {
    var V = vok(), W = RC.norm(kanon(q)).trim().split(' ').filter(Boolean), offen = [], i; for (i = 0; i < W.length; i++) if (/^[a-z]{4,}$/.test(W[i]) && !V[W[i]] && !ALLTAG.test(W[i]) && !(ALIAS[W[i]])) offen.push(i);
    if (!offen.length || offen.length > 3 || W.length < 2) return ''; var K = offen.map(function (i) { var a = klang(W[i]), max = W[i].length > 7 ? 2 : 1, r = []; for (var w in V) { var d = abstand(a, klang(w), max); if (d <= max) r.push([d + (w.charAt(0) === W[i].charAt(0) ? 0 : 0.5), w]); } return r.sort(function (x, y) { return x[0] - y[0]; }).slice(0, 5); });
    var B = []; (function geh(n, S, d, z) { if (n === offen.length) { if (z) B.push([d, S]); return; } K[n].forEach(function (k) { var s = S.slice(); s[offen[n]] = k[1]; geh(n + 1, s, d + k[0], z + 1); }); if (!K[n].length) geh(n + 1, S, d, z); })(0, W, 0, 0);
    B = B.map(function (b) { var kern = b[1].filter(function (w) { return !ALLTAG.test(w); }).join(' '), s = suggest(kern, 3), f = find(kern); if (f && !s.length) { if (!f.m.kat || !f.m.b) f = null; else s = [name(f)]; } var unbelegt = f && f.m.kat && f.m.ok === false ? 0.3 : 0; var nm = f ? J((f.m.b || '') + name(f)) : ''; return f && (!f.m.own || f.m.kat) && offen.every(function (i) { return b[1][i] === W[i] || nm.indexOf(b[1][i]) >= 0; }) && offen.some(function (i) { return b[1][i] !== W[i]; }) ? [b[0] + unbelegt, b[1].join(' '), s[0]] : null; }).filter(Boolean).sort(function (a, b) { return a[0] - b[0]; });
    if (!B.length || B[1] && B[1][0] === B[0][0] && B[1][2] !== B[0][2]) return ''; return B[0][1];
  }
  function find(q) {   // Modell im Suchtext, sonst "Marke + Name" als unbekanntes Modell
    q = kanon(q); var t = RC.norm(q), m = null; L.some(function (x) { if (x.re.test(t) && !(x.not && x.not.test(t)) && !(x.nix && x.nix.test(t))) { m = x; return true; } return false; });
    var h = look(q); if (h && (!m || h.j.length > 5 && h.e.ok && m.re.exec(t)[0].trim().replace(/ /g, '').length + 2 < h.j.length && !m.nums && !(m.v || []).some(function (x) { return x[1].test(t); }) && h.j.indexOf(J(m.s)) !== 0)) m = entry(h, q);
    if (!m) {
      var bs = brands(t), bw = bs.map(function (b) { return RC.norm(b).trim().split(' '); }).reduce(function (a, b) { return a.concat(b); }, []); if (!RC.known(q) && !bs.length) return null; var w = RC.words(q).filter(function (x) { return !BRAND.test(x) && bw.indexOf(x) < 0 && !/^\d ?(?:wd|x\d)$/.test(x); }); if (!w.length || w.join('').length < 3 || GENERIC.test(w.join(' '))) return null;
      m = { n: q.trim(), s: w.join(' '), a: RC.areaOf(q) || (bs.length === 1 && index().brand[J(bs[0])].a.length === 1 ? index().brand[J(bs[0])].a[0] : ''), re: new RegExp('\\b' + w.map(function (x) { return x.replace(/[^a-z0-9]/g, '\\$&'); }).join('\\b.*\\b') + '\\b'), own: 1 }; if (!/\bmini\b/.test(t)) m.not = /\bmini\b/; m.brand = RC.words(q).filter(function (x) { return BRAND.test(x) && x.length > 2; })[0];
    }
    var v = -1; (m.v || []).forEach(function (x, i) { if (v < 0 && x[1].test(t)) v = i; });
    return { m: m, v: v };
  }
  function data(f) { var r = {}, k; for (k in f.m) r[k] = f.m[k]; if (f.v >= 0) for (k in f.m.v[f.v][2]) r[k] = f.m.v[f.v][2][k]; var h = GELERNT[name(f)]; if (h && h.hand) { if (h.scale) r.scale = h.scale; if (h.cells) r.cells = [h.cells, h.cells]; } return r; }
  var GELERNT = {};   // Name -> { scale, cells, span, hand }: aus Angeboten ermittelt oder selbst eingetragen (hand)
  function name(f) { return f.m.n + (f.v >= 0 ? ' ' + f.m.v[f.v][0] : ''); }

  // -> null | {g: Teileart, lv: 0 nennt genau dieses Modell, 1 Version pruefen, 2 passt nach Daten; why}
  var MAP = { flug: { reifen: 'fahrwerk', karo: 'zelle', antrieb: 'zub' }, auto: { zelle: 'zub', prop: 'zub', fahrwerk: 'zub' }, heli: { reifen: 'zub', karo: 'haube', prop: 'rotor', zelle: 'haube', fahrwerk: 'haube' } };
  MAP.flug.haube = 'zelle'; ['rotor', 'kopf', 'heck'].forEach(function (k) { MAP.flug[k] = MAP.auto[k] = 'zub'; }); MAP.auto.haube = 'zub';
  function passt(it, j, f, broken) {   // Defektes: ganze Modelle sind Teilespender, einzelne Teile nur, wenn nicht schon der Titel "defekt" sagt
    var r = j.why ? null : fit(it, j, f) || vielleicht(it, j, f); if (!r || !j.def || broken || it.shop) return r; if (r.g !== 'fz') return RC.broken(RC.norm(it.title)) ? null : r; r.def = 1; r.why = (r.why ? r.why + ' ' : '') + 'Als Teilespender geeignet.'; return r;
  }
  // Stufe 3 "eventuell passend": Schwesterversionen und allgemeine Teile gleicher Groesse. Nur mit Grund, nie als passend gezaehlt
  var NITRO = /kupplung|clutch|vergaser|auspuff|resorohr|kruemmer|\btank|gluehkerze|\bnitro\b|schwungrad|kraftstoff|luftfilter/;
  function vielleicht(it, j, f) {
    var d = data(f), t = liste(RC.norm(it.title.replace(/\(\d+\)/g, ' '))), g = j.types.filter(function (x) { return x !== 'fz'; })[0] || 'zub', why = '', nm = name(f), brand = d.brand || RC.norm(d.n).trim().split(' ')[0];
    if (j.types[0] === 'fz' || /^(?:akku|lader|funk)$/.test(g) || d.nix && d.nix.test(t) || d.a && j.area && j.area !== d.a) return null;
    if (/\brtr\b|\brtf\b|\bbnf\b|\bpnp\b|\barf\b|helikopter|hubschrauber/.test(t) && !/\bfuer\b/.test(t) || !RC.tuning(t) && RC.strong(t) && it.price >= 60) return null;
    var da = d.re.test(t) || !!it.rub;
    if (f.v >= 0 && da) {   // dasselbe Modell, andere Version. Bei anderer Groesse passt praktisch nichts
      var o = f.m.v.filter(function (x, i) { return i !== f.v && x[1].test(t); })[0]; if (o && o[0] !== 'Grom' && !(d.scale && o[2].scale && d.scale !== o[2].scale) && f.m.v[f.v][0] !== 'Grom') why = 'Ist für ' + f.m.n + ' ' + o[0] + ', nicht für deine Version. Einzelne Teile können gleich sein, vergleiche die Teilenummer.';
    } else if (d.nums && !NITRO.test(t) && /\brebel\b.*\bbxe\b/.test(t)) return { g: g === 'zub' ? sorte(t) || g : g, lv: 1, why: 'Nennt den Rebel BXe, die Nummer steht aber nicht in der Zeichnung. Bitte prüfen.' };
    else if (d.nums) {   // LRP S8 Rebel: Truggy und andere S8. Der alte "Rebel 8" hat keine einzige gemeinsame Teilenummer
      if (!NITRO.test(t) && /\blrp\b|\brebel\b/.test(t + ' ' + (it.url || ''))) { if (/\brebel\b.*\btx\b/.test(t)) why = 'Ist für den Rebel TX (Truggy). Ob es beim BXe passt, ist nicht belegt. Maße vergleichen.'; else if (/\bs8\b/.test(t) && !/\brebel ?8\b/.test(t)) why = /\brebel\b/.test(t) ? 'Nennt den S8 Rebel ohne Version, die Nummer steht nicht in der Zeichnung deines BXe. Bitte nachfragen.' : 'Ist für ein anderes LRP-S8-Modell. Nicht belegt, Maße vergleichen.'; }
    } else if (d.kat && brand && t.indexOf(brand) >= 0) {
      var s = d.s || '', stamm = d.base || s.replace(/ (?:v ?\d|pro|sport|evo|exp|mk ?\d|[2-9]\.0)\b.*$/, ''); if (stamm !== s && stamm.length > 1 && new RegExp((/^m\d$/.test(stamm) ? '\\b' + brand + '\\w*(?: hobby)?(?: heli)? ' : '\\b') + flex(stamm) + '\\b(?![.,]\\d)').test(t)) why = 'Ist für eine andere Version des ' + d.b + ' ' + stamm.toUpperCase() + '. Einzelne Teile können gleich sein, vergleiche Teilenummer und Maße.';
    }
    var sc = String(it.title).match(/\b1[:\/]\d{1,2}\b/g) || [];
    if (!why && d.a === A && d.scale && /^(?:reifen|motor|esc|servo)$/.test(g) && sc.some(function (x) { return +x.slice(2) === d.scale; }) && !/kleb|werkzeug|vorrichtung|\btool\b|spray|tasche|gehaeuse|halter|platte|ersatzteil|luefter|haftmittel/.test(t)) { var hx = /\b(\d{2}) ?mm (?:hex|sechskant|mitnehmer)/.exec(t); if (!(hx && d.hex && +hx[1] !== d.hex)) why = 'Allgemeines Teil für 1:' + d.scale + '. ' + (g === 'reifen' ? 'Radaufnahme und Platz im Radkasten prüfen.' : 'Maße, Welle und Stecker prüfen.'); }
    if (!why) return null; if (g === 'zub') g = (d.a === A ? sorte(t) : d.a === F ? sorteF(t) : d.a === 'heli' ? sorteH(t) : '') || g; if (d.a && MAP[d.a][g]) g = MAP[d.a][g]; return { g: g, lv: 3, why: why };
  }
  function sorte(t) {   // Auto: was im Sammeltopf "Kleinteile" landet, aber zu Fahrwerk, Antrieb oder Karosserie gehoert
    var h = t.replace(/ (?:mit|with|inkl|incl|inklusive|fuer|for) .*$/, ' '); if (h.trim().length < 8) h = t;
    if (/schraub|screw|schluessel|werkzeug|\btools?\b|lager|bearing|kabel|stecker|aufkleber|decal|dekor|servo|akku|battery|empfaenger|receiver|regler|\besc\b|luefter|kuehl|heat ?sink|sensor|tasche|koffer|oel\b|\boil\b|staender|\bled\b|licht|leuchte|dichtung|o ring|scheibe|mutter|\bnuts?\b|washer|splint|clips?\b|klammer/.test(h)) return '';
    if (/karosserie ?halter|karo ?halter|body ?(?:mount|post)|mud ?guard|\bfenders?\b|kotfluegel|spoiler|heckfluegel|\brear wing\b|kuehlergrill/.test(h)) return 'karo';
    return /motor ?(?:halter|mount|platte)|bulkhead|\bbrace\b|(?:getriebe|diff\w*) ?(?:gehaeuse|abdeckung|deckel)|gear ?(?:case|cover)|daempfer|\bshocks?\b|federn?\b|\bsprings?\b|lenk(?:gestaenge|platte|hebel|anlenk\w*)|gestaenge|spannschl|turnbuckle|hinge ?pins?|querlenkerstift|unterfahrschutz|stossfaenger|\bskid|driveshaft|\bshafts?\b|\w+welle\b|\bsteering\b|suspension|\barms?\b|\w*streben?\b|\bc ?hubs?\b|slipper|chassis\w+|hub carrier/.test(h) ? 'antrieb' : '';
  }
  function sorteF(t) {   // dasselbe fuer Flugzeuge: Fahrwerk oder Rumpf & Flaechen
    var h = t.replace(/ (?:mit|with|inkl|incl|inklusive|fuer|for|zu|zum|zur|ohne) .*$/, ' ').replace(/battery hatch/, 'hatch'); if (h.trim().length < 8) h = t;
    if (/servo|schraub|screw|schluessel|werkzeug|kabel|stecker|dekor|decal|aufkleber|sticker|folie|kleber|gestaenge|anlenk|pushrod|linkage|\bhorns?\b|ruderhorn|scharnier|hinge|akku|battery|regler|\besc\b|empfaenger|receiver|\bled\b|licht|\blights?\b|tank|magnet|tasche|kleinteile|hardware|lager|motor ?(?:traeger|halter|mount)/.test(h)) return '';
    if (/\w*(?:leicht|sporn|bug|haupt|heck|luft|moosgummi)(?:raed\w+|rad)\b|\braeder|\bwheels?\b|\bskis?\b|\btundra|radschuh|radverkleidung|wheel ?pants?|\bstrut set\b|federbein/.test(h)) return 'fahrwerk';
    return /schwimmer\w*|flaechen(?:streb|verriegel|verbind|halter|servoabdeck)\w*|(?:seiten|hoehen|quer)ruder\b|(?:seiten|hoehen)flosse|\brudders?\b|\bfins?\b|\belevators?\b|\bailerons?\b|\bflaps?\b|landeklappe|wing ?struts?|\bcowl\w*|\bkanzel\w*|cockpit|\bhatch\b|windshield|windscreen|\bstabili[sz]er\b|\bslats?\b|motorspant|randbogen|winglet/.test(h) ? 'zelle' : '';
  }
  function sorteH(t) {   // dasselbe fuer Hubschrauber
    var h = t.replace(/ (?:mit|with|inkl|incl|inklusive|fuer|for|zu|zum|zur|ohne) .*$/, ' '); if (h.trim().length < 8) h = t;
    if (/schraub|screw|schluessel|werkzeug|\btools?\b|scheiben? \d|unterleg|passscheib|kabel|stecker|goldkontakt|aufkleber|decal|sticker|dekor|shirt|\bcap\b|akku|battery|regler|\besc\b|\bvbar|vstabi|v ?link|jeti|spirit|flybarless|\bmodul\b|sensor|tasche|\boel\b|fett\b|kleber|\bled\b|servo ?(?:horn|arm|hebel|getriebe)|scheiben? m\d|schaumstoff|abstandshalter|kugellager|airbrush lack/.test(h)) return '';
    if (/heckblaetter\b|heckblatt\b/.test(h)) return 'rotor';
    if (/heck ?(?:motor|rotor|blatt|pitch|antrieb|steuer|starr|finne|welle|servo|anlenk|schiebe|rohr|gehaeuse|getriebe|riemen|rad|streb|abstuetz|leitwerk|flosse)\w*|\btail\b|\bboom\b|leitwerk|seitenflosse|hoehenflosse/.test(h)) return 'heck';
    if (/hauben?(?:halt|befestig|aufnahm|bolzen|gummi|verschluss)\w*|\bcanopy\b|\w*haube\b|\blandeku\w+|\blandebein\w*|kabinenhaub\w*/.test(h)) return 'haube';
    if (/taumelscheiben\w*|\bts mitnehmer\w*|\bblatt(?:lager|halter|anlenk|verstell)\w*|\bpitch ?(?:arm|hebel|kompensator|slider)\w*|hauptwelle\b|drucklager|kopfdaempf\w*|daempfer ?gummis?\b|daempfungsgummi\w*|swashplate/.test(h)) return 'kopf';
    return /rahmen(?:platte|verbinder|teil|satz|set)?n?\b|hauptrahmen\w*|seiten(?:platte|teil)n?\b|\bframes?\b|grundplatte|bodenplatte|chassis\w*|riemen(?:scheibe|rad|spanner)\w*|zahnriemen|freilauf\w*|\bone ?way\b|ritzel\b|haupt(?:getriebe|zahnrad)\w*|getriebe\w*|motor(?:traeger|halter|platte|montage|aufnahme)\w*|lagerbock\w*|servo ?(?:halter|traeger|platte)\w*|\bpulley\b|\bbelt\b/.test(h) ? 'antrieb' : '';
  }
  function fit(it, j, f) {   // jede Gruppe muss es fuer Auto bzw. Flugzeug auch geben
    var r = fit0(it, j, f), a = f.m.a; if (!r && it.rub && f.v >= 0 && f.m.v) { var tv = RC.norm(it.title.replace(/\(\d+\)/g, ' ')); if (!f.m.v[f.v][1].test(tv) && f.m.v.some(function (x) { return x[1].test(tv); })) return null; }   // nennt ausdruecklich eine andere Version
    if (!r && it.rub) { var ty = j.types.filter(function (x) { return x !== 'fz'; })[0] || 'zub'; r = { g: ty, lv: 1, why: 'Steht beim Shop in der Rubrik „' + it.rub + '“. Ob es bei dir passt, bitte prüfen.' }; } if (r && a === A && r.g === 'zub') { r.g = sorte(RC.norm(it.title)) || 'zub'; if (r.g === 'karo') r.nb = 1; } if (r && a === 'flug' && r.g === 'zub') r.g = sorteF(RC.norm(it.title)) || 'zub'; if (r && a === 'heli' && (r.g === 'zub' || r.g === 'antrieb')) r.g = sorteH(RC.norm(it.title)) || r.g; if (r && a && MAP[a][r.g]) r.g = a === F && r.g === 'antrieb' && /mitnehmer/.test(RC.norm(it.title)) ? 'prop' : MAP[a][r.g]; return r;
  }
  function kanon(t) {   // Kurznamen vereinheitlichen: "Associated B6.3" = RC10B6.3, TLR = Losi
    t = t.replace(/\b(?:sab )?il ?goblin\b/gi, 'SAB ilGoblin').replace(/\b(ilGoblin pro)\b(?! ?\d)/i, '$1 700').replace(/\b(?:sab )?goblin raw (?=(?:420|500|580|700)\b)/gi, 'SAB RAW ');
    t = t.replace(/\be[- ]?flite (?=(?:nano ?(?:s ?[23]?|cp\w*)|mcp ?\w*|mcx\w*|msr\w*|sr ?120|120 ?sr?|130 ?[sx])\b)/gi, 'Blade ').replace(/\basso\b/gi, 'associated').replace(/\btlr\b(?! ?losi)/gi, 'losi'); t = t.replace(/\bscx ?10 ?(iii|ii|pro)\b/gi, 'scx10 $1'); if (/associated/i.test(t)) t = t.replace(/(^|[^a-z0-9.])(?:rc ?10 ?)?((?:b[2-7]|t[4-7]|sc[56])(?:\.\d|\d)?[dm]?)(?![a-z0-9])/gi, '$1rc10$2'); return t;
  }
  function liste(t) {   // "logo 550 600 690" nennt drei Modelle, "savage x xl" zwei
    t = kanon(t).replace(/\bsavage(?: (?:x|flux|hp|ss|2[15]|nitro|and|und))+ xl\b/g, '$& savage xl'); return t.replace(/\b(logo|goblin|t ?rex|protos|raw)((?: \d{3}(?:mm|kv|mah|[a-z]{0,2})(?![a-z0-9])){2,4})/g, function (m, n, z) { return /\d(?:mm|kv|ma)/.test(z) ? m : z.trim().split(' ').map(function (x) { return n + ' ' + x; }).join(' '); });
  }
  var FREMD = /\b(?:fms|freewing|e ?flite|dynam|multiplex|avios|durafly|skynetic|arrows|hsd|xfly|hangar 9|seagull|phoenix model|black horse|parkzone|volantex|graupner|robbe|staufenbiel|amewi|pichler)\b/;
  function mehr(titel, m) {   // "Inferno MP7.5/MP9" und "MP10 und MP9" nennen auch den Inferno MP9
    if (!m.kat || !m.s) return ''; var w = m.s.split(' '), c = w.pop(), b = w.join(' '), z = /^([a-z]{2,})\d+$/.exec(c); if (!z || b.length < 4) return '';
    var x = String(titel).toLowerCase(); return RC.norm(x).indexOf(b) >= 0 && new RegExp('(?:^|[^a-z0-9.])' + z[1] + '\\d[a-z0-9.]*\\s*(?:/|,|&|\\+|und|and|oder)\\s*' + c + '(?![a-z0-9.-])').test(x) ? ' ' + m.s : '';
  }
  var NM = null;   // Teilenummern aus den Zeichnungen (nummern.js), nur mit Marke im Titel
  function nummer(f, it) {
    if (!NM) NM = typeof NUMMERN !== 'undefined' ? NUMMERN : typeof require !== 'undefined' ? require('./nummern.js') : {};
    var L = NM[name(f)] || NM[f.m.n]; if (!L || !/multiplex|\bmpx\b/i.test(it.title)) return ''; var r = '';
    String(it.title).replace(/(?:^|[^\d-])(\d-\d{5}|\d{2} ?\d{4})(?![\d-])/g, function (x, n) { n = n.replace(' ', ''); if (!r && (' ' + L + ' ').indexOf(' ' + n + ' ') >= 0) r = n; return x; }); return r;
  }
  function fit0(it, j, f) {
    var tn = nummer(f, it); if (tn && !j.def && !(j.types.length === 1 && j.types[0] === 'fz')) return { g: j.types.filter(function (x) { return x !== 'fz'; })[0] || 'zub', lv: 0, why: 'Teilenummer ' + tn + ' steht in der Zeichnung deines Modells' };
    var t = liste(RC.norm(f.m.stk || f.m.kat && /^\d+$/.test(f.m.s) ? it.title.replace(/\(\d+\)/g, ' ') : it.title)).replace(/\b(m\d) (v\d) (pro|sport) \2 (pro|sport)\b/, '$1 $2 $3 $1 $2 $4') + mehr(it.title, f.m), d = data(f), ty = j.types, s = j.spec, g = ty.filter(function (x) { return x !== 'fz'; })[0], named = d.re.test(t) && !(d.not && d.not.test(t) && !d.re.test(t.replace(new RegExp(d.not.source, 'g'), ' ')));
    if (d.nix && d.nix.test(t)) return null;
    if (d.a && j.area && j.area !== d.a && !(g === 'akku' && !named && d.a !== A && j.area !== A) && (!named || d.own && (!d.kat || d.brand && t.indexOf(d.brand) < 0))) return null;
    var ganz = ty[0] === 'fz' && !/beleuchtung|upgrade|\b(?:fuer|for)\b/.test(t) && (!it.price || it.price >= (it.shop ? 100 : j.def ? 15 : 60)) && !RC.tuning(t);
    if (d.a === 'heli' && named && !it.shop && it.price >= 200 && !/\b(?:fuer|for|teile\w*|ersatz\w*|zubehoer|sender|tasche|koffer|suche|konvolut|servos?|regler|motor|haube|chassis|mechanik)\b/.test(t) && (!g || g === 'zub' || g === 'rotor')) { ty = ['fz']; g = undefined; ganz = true; }   // ganzer Hubschrauber, auch wenn Blaetter genannt sind
    if (d.a === 'heli' && (!g || g === 'zub') && it.price >= 60 && /hubschrauber|helikopter|\bheli\b/.test(t) && !/\b(?:fuer|for|teile\w*|ersatz\w*|zubehoer|sender|tasche)\b/.test(t)) { ty = ['fz']; g = undefined; }
    var v3 = /^m2v3(pro|sport)?$/.exec(d.j);   // OMP M2 V3: PRO und Sport teilen viele Teile, im Handel oft nur mit anderer Farbe
    if (v3 && /\bomp\w*|\boshm/.test(t) && /\bm2\b/.test(t) && /\bv3 (?:pro|sport)\b/.test(t)) {
      var vp = /\bv3 pro\b/.test(t), vs3 = /\bv3 sport\b|\bv3 pro sport\b/.test(t), kpl = !/steuereinheit|flybarless|controller/.test(t) && (ganz || ty[0] === 'fz') || /helikopter|helicopter|hubschrauber|\b(?:bnf|rtf|pnp)\b/.test(t);
      if (vp && vs3) return { g: kpl ? 'fz' : g || 'zub', lv: 0, why: 'Für M2 V3 PRO und Sport angegeben' };
      if (v3[1] && (v3[1] === 'pro' ? !vp : !vs3)) return kpl ? null : { g: g || 'zub', lv: 1, why: 'Ist für den M2 V3 ' + (vp ? 'PRO' : 'Sport') + ' angegeben. Manche Teile unterscheiden sich nur in der Farbe, frag im Zweifel beim Shop nach.' };
    }
    if (d.kat && !named && !(d.not && d.not.test(t))) {   // Chassis oder kuerzerer Name desselben Modells
      var cx = d.ch && ty[0] !== 'fz' && g && (d.chre.test(t) ? 0 : d.chb.test(t) ? 1 : -1);
      if (d.ch && cx === 0) return { g: g, lv: g === 'karo' || d.chs.length > 1 ? 1 : 0, why: d.chs.length > 1 ? 'Dein Modell gab es mit Chassis ' + d.ch + '. Prüfe, welches du hast.' : g === 'karo' ? 'Karosserie für das Chassis ' + d.ch + '. Radstand prüfen.' : 'Für das Chassis ' + d.ch + ' deines Modells' };
      if (d.ch && cx === 1) return { g: g, lv: 1, why: 'Nennt eine andere Ausführung des Chassis ' + d.ch + '. Bitte prüfen.' };
      if (d.bre && d.bre.test(t) && fremd(t, d)) return null;
      if (d.bre && d.bre.test(t) && (!d.brand || t.indexOf(d.brand) >= 0)) return { g: ganz ? 'fz' : g || 'zub', lv: 1, why: 'Nennt nur „' + (d.bn || d.base) + '“, nicht genau deine Version. Bitte prüfen.' };
    }
    if (d.nums) {   // Teilenummern schlagen den Namen
      var nr = (String(it.title) + ' ' + (it.desc || '') + ' ' + (it.url || '')).match(/(?<!\d)(?:13[2-4]\d{3}|1240\d\d)(?!\d)/g) || [], ok = nr.filter(function (x) { return d.nums.indexOf(x) >= 0; })[0], whole = named && RC.strong(t) && !/bodenplatte|achse|teile|konvolut/.test(t);
      if (named && !whole && /bodenplatte|chassis|achse/.test(t)) g = 'antrieb';
      if (ok && !whole) return { g: g || 'zub', lv: 0, why: 'Teilenummer ' + ok + ' steht in der Zeichnung deines Modells' }; if (nr.length && !ok && it.shop) return null; if (it.shop && /\brebel\b/.test(t) && /\blrp\b/.test(it.url || '')) named = true;
      if (named) { var k = d.like(t); if (!k) return null; if (k[0]) return { g: whole || !g && !/teile|konvolut|platte/.test(t) && (!it.price || it.price >= 80) ? 'fz' : g || 'zub', lv: 1, why: whole || !g ? k[2] : k[1] }; }
    }
    if (named && d.kat && d.brand && t.indexOf(d.brand) < 0) {
      if (/^\d+$/.test(d.s)) return null;   // "2400" allein ist kein Modellname
      if (d.a === F && FREMD.test(t)) return null;   // gleiches Vorbild, anderer Hersteller
    }
    if (d.kat && d.brand && t.indexOf(d.brand) < 0) {   // gleicher Name, anderes Modell
      var ix = index(), bt = brands(t), gl = Object.prototype.hasOwnProperty.call(ix.key, d.j) ? ix.key[d.j] : [];
      if (bt.some(function (b) { return b !== d.b && (gl.some(function (e) { return e.b === b; }) || d.a && ix.brand[J(b)] && ix.brand[J(b)].a.indexOf(d.a) < 0); })) return null;
    }
    if (d.kat && !named && d.a === A && /[a-z]{2,}\d+$/.test(d.j)) {   // MBX8R beim MBX8
      var ab = new RegExp('\\b' + flex(d.n.slice(d.b.length + 1)) + ' ?([a-z]{1,2})\\b').exec(t); if (ab && !/^(?:in|im|zu|mm|v|x|fz|o|u|an|am)$/.test(ab[1])) return { g: ganz ? 'fz' : g || 'zub', lv: 1, why: 'Nennt die Ausführung „' + ab[0].trim().toUpperCase() + '“. Ob es bei deiner passt, bitte prüfen.' };
    }
    if (!named && d.near && d.near[0].test(t)) return { g: ganz ? 'fz' : g || 'zub', lv: 1, why: d.near[1] };
    if (named) {
      if (d.j === 'm2v3' && /\bv3 pro\b/.test(t) && /\bv3 sport\b/.test(t)) return { g: ganz ? 'fz' : g || 'zub', lv: 0, why: 'Für M2 V3 PRO und Sport angegeben' };   // den V3 gibt es nur als PRO und Sport
      var sis = d.kat && sister(t, d); if (sis) return { g: ganz ? 'fz' : g || 'zub', lv: 1, why: 'Ist für „' + sis + '“. Ob es bei dir passt, bitte prüfen.' };
      if (s.scale && d.scale && s.scale !== d.scale) return null;
      if (!RC.tuning(t) && (ty[0] === 'fz' || !ty.length) && (RC.strong(t) || !it.price || it.price >= (it.shop ? 130 : j.def ? 15 : 60)) && !(it.shop && it.price && it.price < 60) || !RC.tuning(t) && it.price >= 150 && RC.strong(t) && ty.length > 1) { var nb = d.brand && t.indexOf(d.brand) < 0 && RC.norm(it.desc).indexOf(d.brand) < 0; return { g: 'fz', lv: nb ? 1 : 0, why: nb ? 'Marke nicht genannt. Bitte prüfen.' : '' }; }
      if (!g) g = 'zub';
      if (g === 'akku' && d.cells && s.cells && !cell(s.cells, d)) return null;
      if (f.v >= 0) {
        var hit = f.m.v[f.v][1].test(t), other = f.m.v.some(function (x, i) { return i !== f.v && x[1].test(t); });
        if (!hit && other) return null; if (!hit) return { g: g, lv: 1, why: 'Nennt ' + f.m.n + ', aber keine Version. Bitte prüfen.' };
      } else if (f.m.v) { var vs = f.m.v.filter(function (x) { return x[1].test(t); }).map(function (x) { return x[0]; }); return { g: g, lv: vs.length ? 0 : 1, why: vs.length ? 'Für ' + f.m.n + ' ' + vs.join(' und ') : 'Nennt ' + f.m.n + ', aber keine Version. Bitte prüfen.' }; }
      if (d.brand && t.indexOf(d.brand) < 0 && RC.norm(it.desc).indexOf(d.brand) < 0) return { g: g, lv: 1, why: 'Nennt „' + d.s + '“, aber nicht die Marke. Bitte prüfen.' };
      return { g: g, lv: 0, why: 'Für ' + name(f) };
    }
    if (g === 'akku' && d.cells && s.cells && cell(s.cells, d) && s.mah && (!d.mah || s.mah >= d.mah[0] && s.mah <= d.mah[1]) && !/\bli ?ion\b|nimh|\btx\b|sender/.test(t))
      return { g: g, lv: 2, why: (s.cells < d.cells[0] ? s.cells + 'S: du brauchst zwei davon. ' : s.cells + 'S passt. ') + (d.mah ? '' : 'Kapazität, ') + 'Stecker und Maße prüfen.' };
    if (g === 'lader' && d.cells && /lipo|li po|\b[2-8] ?s\b|balance|multi/.test(t)) { var mx = t.match(/\b(?:[1-8] ?(?:bis )?)?([1-9]) ?s\b/); if (mx && +mx[1] * (d.two ? 2 : 1) < d.cells[1]) return null; return { g: g, lv: 2, why: 'LiPo-Lader. Zellenzahl und Stecker prüfen.' }; }
    if (g === 'servo' && d.std && (/standard/.test(t) || s.kg >= 6 && s.kg <= 45) && !/mini|micro|low ?profile|\b\d{1,2} ?g\b|horn|\barm\b|getriebe|halter|saver|kabel|m1x5\b/.test(t)) return { g: g, lv: 2, why: 'Servo in Standardgröße. Zähnezahl fürs Servohorn prüfen.' };
    if (g === 'reifen' && d.hex && s.scale === d.scale && new RegExp('\\b' + d.hex + ' ?mm').test(t) && !/mitnehmer|adapter/.test(t)) return { g: g, lv: 2, why: d.hex + ' mm Radmitnehmer passt. Platz im Radkasten prüfen.' };
    if (g === 'prop' && d.prop && s.prop === d.prop) return { g: g, lv: 2, why: 'Größe ' + d.prop + ' wie beim Antriebssatz. Klapp- oder Starrpropeller prüfen.' };
    return null;
  }
  function cell(c, d) { return c >= d.cells[0] && c <= d.cells[1] || !!d.two && c * 2 >= d.cells[0] && c * 2 <= d.cells[1]; }
  function queries(f, type) {   // zusaetzliche Suchen je Teileart
    var d = data(f), s = d.s + (f.v >= 0 ? ' ' + f.m.v[f.v][0].toLowerCase().replace(':', '/') : ''), r = [], c = d.cells && (d.two ? d.cells[1] / 2 : d.cells[1]);
    function add(t, q) { if (!type || type === t) r.push(q); }
    if (d.qs) return type && type !== 'akku' ? ['rebel ' + RC.T[type].q, 'lrp rebel'] : d.qs;
    if (d.ch) s = d.b.toLowerCase() + ' ' + d.chs[0].toLowerCase(); else if (d.kat && d.brand) s = d.brand + ' ' + s;
    if (d.a === 'heli') { add('rotor', s + ' rotorblätter'); add('zub', s + ' ersatzteile'); add('haube', s + ' haube'); add('heck', s + ' heck'); add('motor', s + ' motor'); if (d.base) add('kopf', (d.brand ? d.brand + ' ' : '') + d.base + ' ersatzteile'); if (c) add('akku', 'lipo ' + c + 's ' + Math.round((d.mah[0] + d.mah[1]) / 200) * 100); if (type && r.length < 2) r.push(s + ' ' + RC.T[type].q); return r.filter(function (x, i) { return r.indexOf(x) === i; }).slice(0, 7); }
    if (d.base && !d.ch) add('antrieb', (d.brand ? d.brand + ' ' : '') + d.base + ' ersatzteile');
    if (d.a !== F) { add('reifen', s + ' reifen'); add('karo', s + ' karosserie'); add('motor', s + ' motor'); add('servo', s + ' servo'); add('antrieb', s + ' ersatzteile'); }
    if (d.a !== A) { add('motor', s + ' motor'); add('zelle', s + ' tragflächen'); add('zub', s + ' ersatzteile'); }
    if (c) add('akku', 'lipo ' + c + 's ' + (d.a === F || d.mah[1] < 3000 ? Math.round((d.mah[0] + d.mah[1]) / 200) * 100 : 5000)); if (d.prop) add('prop', 'luftschraube ' + d.prop);
    if (type && !r.length) r.push(s + ' ' + RC.T[type].q); return r.filter(function (x, i) { return r.indexOf(x) === i; }).slice(0, 6);
  }
  function facts(f, fest) { var d = data(f), r = []; if (fest && (GELERNT[name(f)] || {}).hand) return []; if (d.scale) r.push('Maßstab 1:' + d.scale); if (d.cells) r.push('Akku ' + (d.cells[0] === d.cells[1] ? '' : d.cells[0] + ' bis ') + d.cells[1] + 'S' + (d.two ? ' (meist zwei Akkus)' : '')); if (d.rot) r.push('Rotordurchmesser ' + d.rot + ' mm'); if (d.hex) r.push('Radmitnehmer ' + d.hex + ' mm'); if (d.std) r.push('Standardservo'); if (d.prop) r.push('Luftschraube ' + d.prop); if (d.ch) r.push('Chassis ' + d.ch); if (d.nr) r.push('Artikelnummer ' + d.nr); return r; }
  return { L: L, ORDER: ORDER, find: find, tipp: tipp, fit: fit, passt: passt, name: name, queries: queries, sorte: sorte, sorteF: sorteF, sorteH: sorteH, facts: facts, gelernt: GELERNT, data: data, suggest: suggest, kin: kin, versionen: versionen, index: index };
})();
if (typeof module !== 'undefined') module.exports = MODELLE;
