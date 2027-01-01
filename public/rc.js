'use strict';
/* RC-Modellbau: erkennt aus Titel und Kurztext, ob etwas zu Auto oder Flugzeug gehoert, welches Teil es ist und welche Daten es hat. */
var RC = (function () {
  function norm(s) {
    return ' ' + String(s || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2').replace(/\b1 ?[:\/] ?(\d{1,2})\b(?![.,]\d)/g, ' m1x$1 ').replace(/[^a-z0-9.+]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }
  // area: a = nur Auto, f = nur Flugzeug, leer = beides
  var T = {
    fz: { n: 'Komplette Modelle', q: { auto: 'rc auto', flug: 'rc flugzeug', heli: 'rc hubschrauber', '': 'rc modell' } },
    motor: { n: 'Motoren', q: 'motor', w: /motor(?:en|s)?\b|antriebss(?:atz|et)|moteurs?\b|\bdle ?\d\d|\bwebra\b|\bsaito\b|\bzenoah\b|\bos max\b|\bverbrenner\b|triebwerk|\bturbine\b/ },
    esc: { n: 'Regler', q: 'regler', w: /regler\b|\besc\b|\bbec\b|speed ?controller|variateur/ },
    servo: { n: 'Servos', q: 'servo', w: /ser[vw]os?\b/ },
    akku: { n: 'Akkus', q: 'lipo', w: /\bli ?po\w*|\bli ?ion\b|akkus?\b|\bakkupack|\bnimh\b|\blife ?po4?\b|batterie/ },
    lader: { n: 'Ladegeräte', q: 'ladegerät', w: /ladegeraet|\blader\b|ladestation|charger|chargeur|caricabatteri|caricatore/ },
    funk: { n: 'Fernsteuerung', q: 'fernsteuerung', w: /fernsteuerung|\bsender\b|empfaenger|funkanlage|fernbedienung|\breceiver\b|transmitter|\b(?:mc|mx|mz) ?\d{2}\b|\b(?:fut)?aba t?\d+|\bdx ?\d\w?\b|\bd[cs] ?1[2468]\b|\bcockpit sx|\broyal ?(?:pro|evo|sx)|\bm ?link\b|taranis|radiomaster|\bgyro\b|kreisel/ },
    reifen: { n: 'Reifen & Felgen', q: 'reifen', a: 'a', w: /reifen\b|felgen?\b|raeder\b|\btires?\b|\bwheels?\b|radsatz|\broues?\b|\bpneus?\b|\bjantes?\b|\bgomme\b/ },
    karo: { n: 'Karosserie & Anbauteile', q: 'karosserie', a: 'a', w: /karosserien?\b|\bkaro\b|\bbody\b|bodyshell|lexan|^ carrosserie|carrozzeria/ },
    antrieb: { n: 'Chassis & Antrieb', q: 'chassis', a: 'ah', w: /chassis?\b|diffs?\b|differen[tz]ial|getriebe\b|kardan\w*|cardans?\b|\btriangles?\b|\ba arms?\b|suspension|querlenker|daempfer\b|stossdaempfer|achsen?\b|achsschenkel|ritzel|hauptzahnrad|antriebswelle|spurstange|stossstange|bumper|tuningteile|pare choc|daempferbruecke|(?:sturz|lenk|zug|schub)stangen?\b|zahnrad|zahnraeder|kegelrad|schwungrad|mitnehmer\b|kupplung|\bwellen?\b|antriebswellen|federteller|kolbenplaettchen|unterboden|skid ?plate|traeger\b|stabilisator|motorplatte|federn\b|lenkung|lenkhebel|wheelie|knuckles?\b|drag link|sway bar|shock tower|\bcvd\b|driveshaft|(?<!landing |nose |tail )gear(?:box)?\b|links\b.*(?:set|alu)/ },
    prop: { n: 'Propeller & Impeller', q: 'propeller', a: 'f', w: /propeller|luftschraube|\bprops?\b|impeller|\bedf\b|spinner|klapplatte|mittelstueck/ },
    zelle: { n: 'Rumpf & Flächen', q: 'tragfläche', a: 'f', w: /tragflaeche|\bflaechen?(?:satz)?\b|\brumpf\w*|leitwerk|\bwings?\b|fuselage|\bcanopy\b|horizontal stab|vertical stab|\btail set|\bfloats?\b|schwimmer\b|kabinenhaube|motorhaube|flaechentasche|flaechenschutz|\bfluegel\b|flaechenstahl|steckung/ },
    fahrwerk: { n: 'Fahrwerke', q: 'einziehfahrwerk', a: 'f', w: /fahrwerk|retracts?\b|landing gear|(?:nose|tail) ?(?:gear|wheel)/ },
    rotor: { n: 'Rotorblätter', q: 'rotorblätter', a: 'h', w: /rotorbl(?:aetter|att)\w*|\b(?:main|tail|rotor) ?(?:rotor )?blades?\b|hauptrotor\b|heckrotor\b/ },
    kopf: { n: 'Rotorkopf & Taumelscheibe', q: 'rotorkopf', a: 'h', w: /rotorkopf|taumelscheibe|swash ?plate|blatthalter|blade grips?|rotor ?(?:head|hub|nabe)|zentralstueck|paddelstange|paddel\b|fly ?bar\b(?!less)|rotorwelle|\bspindle\b|blattlagerwelle\b|\bmain ?shaft/ },
    heck: { n: 'Heck & Heckausleger', q: 'heckrohr', a: 'h', w: /heckrohr|heckausleger|tail ?boom|heckriemen|heckgehaeuse|heckgetriebe|heckfinne|heckwelle|tail ?(?:case|fin|unit|rotor (?!blade)|pitch|drive)/ },
    haube: { n: 'Haube & Landegestell', q: 'kabinenhaube', a: 'h', w: /landegestell|\bkufen\w*|kufen(?:gestell|satz|buegel)|landing skids?|\bskids?\b(?! ?plate)/ },
    zub: { n: 'Kleinteile & Zubehör', q: 'zubehör', w: /kabel\b|\bcables?\b|stecker\b|ventil\b|tank\b|tankstation|sensor(?:en)?\b|telemetrie|safety switch|stuetzrad|schutzhaube|\bbrace\b|mudguard|schuetzer\b|ersatzteile?\b|\bteile\b|zubehoer|\bsupport\b|bulkhead|\bkoffer|tasche\b|bauplaene|bauplan\b|buzzer|power ?switch|filet de|programmer\b|schrauben|kugellager|verlaengerung|aufkleber|dekor|folie|\bpulli\b|shirt\b|\bcap\b|\bcrimp|klettband|\w*halter(?:ung)?\b|\bmount\b|kuehlkoerper|heatsink|luefter\b|servo ?(?:horn|arm|hebel|saver|rahmen|tester|getriebe|halter\w*|mount|plate)|esc tray|receiver box|holmverbinder|kunststoffteilesatz|dekorbogen|schutz\b|rails\b|abdeckung|stopfen|scharnier|gestaenge|decals?\b/ }
  };
  var CAR = /traxxas|\barrma\b|\btamiya\b|\blosi\b|\bhpi\b|kyosho|\baxial\b|team associated|\breely\b|absima|\bcarson\b|\bmaverick\b|\bftx\b|redcat|\bhsp\b|xray|\bmugen\b|serpent|\bsworkz|\byikong|\brc4wd|smartech|\bfg modellsport|\bcen\b|\bmcd\b|\bgmade\b|vaterra|\bmst\b|\bcorally\b|\blrp\b|\bansmann\b|\bmjx\b|\bbuggy|truggy|crawler|monster ?truck|short ?course|\bstampede|\brustler|\bslash\b|\bx ?maxx|\be ?revo|\bt ?maxx|\bkraton|\btyphon|\btrx ?\d|\bscx ?\d|\bdrift|rc ?(?:car|auto|truck|lkw)|modellauto|tourenwagen|onroad|offroad|verbrenner auto|\bkarosserie|reifen\b|\bwpl\b|hobao|hyper 7|savage|\bdefender\b|\bbronco\b/;
  var FLY = /flugzeug|flugmodell|flieger|\bsegler\b|segelflug|motorsegler|spannweite|multiplex|\be ?flite|horizon hobby flug|easy ?star|easy ?glider|funcub|\bfunjet|hangar ?9|\bfreewing|\bfms\b|impeller|\bedf\b|\bjets?\b|warbird|spitfire|mustang p|\bp ?51|messerschmitt|\bbf ?109|\bme ?(?:109|262|163)\b|corsair|stuka|\bcessna|\bpiper\b|\bcub\b|\bextra (?:3[03]0|260)|\bedge 540|\bsbach|\byak ?\d+|\bsu ?(?:26|29|31)\b|\bpitts|doppeldecker|kunstflug|\bf3[abfjk]\b|\bf5[bj]\b|\bdlg\b|hotliner|nurfluegel|delta\b|trainer\b|graupner (?:taxi|amigo|cirrus)|parkzone|flitework|\bcarf\b|\basw\b|\bask ?\d+|\bls ?\d\b|discus|\bventus|\barcus\b|phoenix model|seagull|tragflaeche|luftschraube|schleppmaschine|\bhlg\b|jeti|einziehfahrwerk|wellenlaeufer kolibri|rc plane|airliner|\bf ?(?:16|18|15|14|86|35)\b|eurofighter|\ba ?10\b|tornado|\bmpx\b/;
  var HELI = /hubschrauber|helikopter|helicopter|\bhelis?\b|\bt ?rex\b|\balign\b|\bgoblin (?:\d|kraken|black|raw|buddy|fireball)|\bsab (?:goblin|raw)|\bmikado\b|\blogo (?:10|14|16|20|24|30|[2-8]\d0)\b|\bhirobo\b|\bwalkera\b|\bhenseleit\b|\bminicopter\b|\bgaui\b|\bprotos (?:3|4|5|7|8)\d0|\braptor (?:30|50|60|90|e ?\d{3})\b|\bmini titan\b|\bblade (?:\d{2,3}|m?cp|nano|msr|mcx|cx\d?|fusion|sr)\b|\bnano cp\b|\bmcp ?x\b|\bhughes (?:300|500)|\bbell (?:47|206|212|222|412|429|uh)|rotorbl(?:att|aett)|rotorkopf|taumelscheibe|flybarless|\bomp(?:hobby)?\b|\bgoosky\b|\bfuna? ?key heli/;
  // Reine Standmodell-Massstaebe (1:43, 1:50 und 1:87 gibt es auch ferngesteuert) und leere Schachteln
  var STAND = /\b1 ?[:\/] ?(?:48|72|100|144|200|350|400|700)\b/, FERN = /\brc\b|ferngesteuert|fernsteuer|2[.,]4 ?ghz|\brtr\b|\brtf\b|\barf\b|\bpnp\b|\bbnf\b/i;
  var SCHA = '(?:ovp|(?:original|umzugs|leer)?(?:karton|verpackung|schachtel|box)|boxen|kiste)', LEERB = new RegExp('\\bleer(?:karton|verpackung|schachtel|box)|\\bleere[rsn]? (?:original )?' + SCHA + '\\b|\\b' + SCHA + ' (?:ist )?(?:leer|ohne inhalt)\\b|\\b(?:nur|only) (?:die |der |the |original )?' + SCHA + '\\b(?! (?:ist |war |wurde |leicht |etwas )*(?:beschaedigt|geoeffnet|offen|defekt|fehlt|eingerissen|damaged|opened))|\\bempty box|\\bbox only\\b|\\bscatola vuota|\\bboite vide|\\bcaja vacia|\\blege doos');
  var OTHER = /\bdrohnen?\b|quadro?copter|multicopter|\bfpv\b|\bdji\b|\bboot\b|\bboat\b|polizeiboo?tt?|\bschiff|\w+boot\b|\w+schiff\b|\bplafit\b|\bscaleauto\b|\btamiya\b.*\bmini ?4 ?wd\b|\bmagazin \d|car magazin|\bzeitschrift|\bm1x(?:72|144)\b|\bitaleri|trumpeter|hobbyboss|hobby boss\b|\bairfix\b|\bhasegawa\b|segelyacht|segelboot|rennboot|\bspur (?:h0|n|z|g|tt)\b|maerklin|fleischmann|lokomotive|\blok\b|eisenbahn|carrera (?:digital|go|evolution|bahn|132|124)|\bslotcar|standmodell|\bdiecast|\bspur ?h0|\brevell\b(?!.{0,20}control)|\bherpa\b|\bwiking\b|\bsiku\b|\bschuco\b|minichamps|playmobil|\blego\b|hot wheels/;
  var STRONG = /hubschrauber|helikopter|rc ?heli\b|\brtr\b|\brtf\b|\bpnp\b|\bbnf\b|\barf\b|rc ?(?:auto|car|flugzeug|modellauto|modell|jet|buggy|crawler|truck|monstertruck|segler|flieger)\b|ferngesteuerte|flugmodell|flugzeug\b|modellflugzeug|segler\b|komplettset|komplett|flugfertig|fahrbereit|fahrfertig/;

  var MODEL = /\b(?:slash|rustler|stampede|x ?maxx|t ?maxx|maxx|e ?revo|kraton|typhon|trx ?4m?|scx ?\d+|savage|sledge|buggy|truggy|crawler|cessna|easy ?star|funcub|extra 3[03]0|spitfire|segler)\b/;
  function area(t) { if (HELI.test(t)) return 'heli'; var c = CAR.test(t), f = FLY.test(t); return c && !f ? 'auto' : f && !c ? 'flug' : ''; }
  function parts(t) {   // Teilearten, die im Titel selbst verkauft werden (nicht das Zubehoer hinter "mit")
    var h = t.replace(/ (?:mit|with|w|inkl|incl|inklusive|samt|ohne|plus) .*$/, ' '); if (h.trim().length < 4) h = t;
    function find(x) { return Object.keys(T).filter(function (k) { return T[k].w && T[k].w.test(x); }); }
    var left = h.split(' + ')[0]; if (left !== h && !find(left).length && (CAR.test(left) || FLY.test(left))) h = left + ' ';   // "Buggy + Akku + Lader"
    var k2, r = find(h), own = !/ (?:fuer|for|pour|per|von|passend|ersatz\w*) /.test(h);
    if (own && / (?:rtr|rtf|pnp|bnf|arf) /.test(h)) return ['fz'];
    if (/^ (?:\S+ ){0,3}?(?:\S*kabel|cables?|\S*buzzer|\S*tasche|power switch)\b/.test(h) && !/ (?:mit|inkl) /.test(h)) return ['zub'];
    if (r.indexOf('lader') >= 0 && r.indexOf('akku') >= 0 && !/ (?:\+|und|et|and|e|set) /.test(h)) r.splice(r.indexOf('akku'), 1);
    var mo = h.search(MODEL); if (mo >= 0 && own) r = r.filter(function (k) { return !/^(?:akku|lader|funk)$/.test(k) || h.search(T[k].w) < mo; });
    if (/servo ?(?:horn|arm|hebel|saver|rahmen|tester|getriebe|halter\w*|mount|plate)|esc tray|receiver box|getriebesatz fuer|motor ?(?:halter|kuehl|platte|luefter|abdeckung)|motor (?:halter|mount)|(?:akku|empfaenger|regler) ?(?:halter|box|fach|platte)|akku ?(?:klemm|klebe|strap|traeger|schiene|rutsche|befestigung)|heatsink|kuehlkoerper|body mount|karosseriehalter/.test(h) && !/ (?:mit|inkl) /.test(h)) return ['zub'];
    if (r.indexOf('rotor') >= 0) {   // Halter, Schrauben, Wellen, Daempfer sind keine Blaetter
      if (/tasche|waage|transport|schaumstoff|foam|schutzhuelle|blattschoner/.test(h)) return ['zub'];
      if (!/blaett|blatt|blade/.test(h) || /schraub|bolzen|\bclips?\b|lagerung|\w*arm\b|\bpitch\b|rotor halter|gehaeuse|blatt ?(?:halter|lager)|\w*lager\b|welle\b|daempf|scheibe|huelse|distanz|gelenk|halterung|\bgrips?\b|\bholder|screw|bearing|shaft|spindle|spacer|washer|damper|o ring|gewicht/.test(h)) { r.splice(r.indexOf('rotor'), 1); k2 = /heckrotor|\btail\b/.test(h) ? 'heck' : 'kopf'; if (k2 === 'heck') r = r.filter(function (k) { return k !== 'kopf'; }); if (r.indexOf(k2) < 0) r.unshift(k2); }
    }
    if (r.length > 1 && r.indexOf('zub') >= 0) r.splice(r.indexOf('zub'), 1);
    var loose = h.replace(/fernbedienung|brushless motor|elektromotor|verbrenner ?motor|\bmotor(?:segler|flugzeug|modell)/g, ' ');
    if (r.length && STRONG.test(h) && !/ (?:fuer|for|von|passend|aus|ersatz\w*) /.test(h)) {   // "RC Auto Brushless Motor 80 km/h" ist ein Auto, "RC Auto Reifen" nicht
      var s = h.search(STRONG), rest = Object.keys(T).filter(function (k) { return T[k].w && T[k].w.test(loose); });
      var first = Math.min.apply(0, r.map(function (k) { return h.search(T[k].w); })), gap = first > s ? h.slice(s, first).trim().split(' ').length : 0;
      if (!rest.length || r.length > 2 || gap > 3) return ['fz'];
    }
    if (!r.length && (STRONG.test(t) || CAR.test(t) || FLY.test(t) || /\bm1x\d/.test(t))) return ['fz'];
    return r;
  }
  function specs(t) {
    var s = {}, m, a;
    if ((m = t.match(/\bm1x(\d{1,2})\b/))) s.scale = +m[1];
    if ((m = t.match(/\b(1?\d) ?s(?: ?\d ?p)?\b(?! ?(?:gr|tueck))/)) && +m[1] >= 1 && +m[1] <= 14) s.cells = +m[1];
    else if ((m = t.match(/\b(7\.4|11\.1|14\.8|18\.5|22\.2|7\.6|11\.4|15\.2)0? ?v/))) s.cells = Math.round(m[1] / 3.75);
    if ((m = t.match(/\b(\d{3,5}) ?mah\b/))) s.mah = +m[1]; else if ((m = t.match(/\b(\d{1,2}(?:\.\d)?) ?ah\b/))) s.mah = m[1] * 1000;
    if ((m = t.match(/\b(\d{2,5}) ?(?:kv\b|u ?min ?v|rpm ?v)/)) || (m = t.match(/\bkv ?(\d{3,5})\b/))) s.kv = +m[1];
    if ((m = t.match(/\b(\d{1,3}) ?(?:a|amp|ampere)\b/))) s.amp = +m[1];
    if ((m = t.match(/\b(\d{1,3}(?:\.\d)?) ?kg\b/))) s.kg = +m[1];
    if ((m = t.match(/\b(\d{3,4}) ?mm\b/)) && +m[1] >= 400) s.span = m[1] / 1000;
    else if ((m = t.match(/\b(\d{2,3}) ?cm\b/)) && +m[1] >= 40) s.span = m[1] / 100;
    else if ((m = t.match(/\b(\d(?:\.\d{1,2})?) ?(?:m|meter)\b/)) && +m[1] >= .5) s.span = +m[1];
    s.power = /verbrenner|nitro|benzin|\bgas ?motor|methanol|\b\d(?:\.\d+)? ?ccm|\b\d{2} ?ccm|2 ?takt|4 ?takt|glueh/.test(t) ? 'v' : /brushless|\bbl\b|buerstenlos|\bbl ?\d s\b|\bvxl\b|\bblx\b/.test(t) ? 'bl' : /brushed|buerstenmotor|\b(?:540|550|775) ?(?:er|motor)|\bxl ?5\b/.test(t) ? 'br' : null;
    if ((m = t.match(/\b(\d{1,2}(?:\.\d)?) ?x ?(\d{1,2}(?:\.\d)?)\b/))) s.prop = m[1] + 'x' + m[2];
    return s;
  }
  function broken(t) { return /defekt|kaputt|bastler|ersatzteiltraeger|ersatzteilspender|geblaeht|aufgeblaeht|tiefentladen|schrott|unvollstaendig|absturzschaden|abgestuerzt|crash ?schaden|funktioniert nicht|geht nicht|ohne funktion|reparaturbeduerftig/.test(t.replace(/(?:nicht|kein|keine|nie|ohne|nichts|never) (?:\w+ )?(?:defekt\w*|kaputt\w*|abgestuerzt|geblaeht|absturz\w*|crash)|absturzfrei/g, ' ')); }
  function wanted(t) { return /^ (?:ich |wir )?(?:suche|gesucht|ankauf|kaufe)\b|\bgesucht\b|\bankauf\b|\bs ?biete\b.*\bsuche\b/.test(t); }

  var SC = ['5', '8', '10', '12', '14', '16', '18', '24'], PW = ['power', 'Antrieb', [['bl', 'Brushless'], ['br', 'Bürstenmotor'], ['v', 'Verbrenner']]];
  function ab(k, l, a, u) { return [k, l, a.map(function (x) { return [String(x), 'ab ' + x.toLocaleString('de-DE') + ' ' + u]; })]; }
  var scale = ['scale', 'Maßstab', SC.map(function (x) { return [x, '1:' + x]; })];
  function filters(type, ar) {
    return ({
      fz: ar === 'auto' ? [scale, PW] : ar === 'flug' ? [['span', 'Spannweite', [['0-1', 'bis 1 m'], ['1-1.5', '1 bis 1,5 m'], ['1.5-2', '1,5 bis 2 m'], ['2-3', '2 bis 3 m'], ['3-9', 'über 3 m']]], PW] : [],
      motor: [PW, ['kv', 'Drehzahl', [['0-800', 'bis 800 kV'], ['800-1500', '800 bis 1500 kV'], ['1500-3000', '1500 bis 3000 kV'], ['3000-99999', 'über 3000 kV']]]],
      esc: [ab('amp', 'Strom', [20, 30, 40, 60, 80, 100, 120, 150], 'A')], servo: [ab('kg', 'Stellkraft', [3, 6, 10, 15, 20, 25, 35], 'kg')],
      akku: [['cells', 'Zellen', [2, 3, 4, 5, 6, 8].map(function (x) { return [String(x), x + 'S']; })], ab('mah', 'Kapazität', [1000, 2200, 3000, 4000, 5000, 6000], 'mAh')], reifen: [scale], karo: [scale]
    })[type] || [];
  }
  function fits(v, want, k) {
    if (/-/.test(want)) { var r = want.split('-'); return v >= +r[0] && v <= +r[1]; }
    return k === 'amp' || k === 'kg' || k === 'mah' ? v >= +want : String(v) === want;
  }
  var GEN = /^(?:rc|r|c|auto|autos|car|cars|flugzeug|flugzeuge|flieger|modell|modellbau|modellflugzeug|teile|teil|ersatzteile|ferngesteuert|gebraucht|und|fuer|mit|der|die|das|set)$/;
  function words(q) {
    return norm(q).trim().split(' ').filter(function (w) { return w && !GEN.test(w) && !/^m1x\d+$|^\d+s$|^\d+(?:mah|kv|a|kg|mm|cm)$/.test(w) && !Object.keys(T).some(function (k) { return T[k].w && T[k].w.test(' ' + w + ' '); }); });
  }
  function judge(it, o) {
    var t = norm(it.title), d = norm(it.desc), all = t + d, r = { why: '', types: parts(t), spec: specs(t), area: area(t) || area(d), miss: [] }, w = words(o.q), ds = specs(d), k;
    r.def = broken(all);
    for (k in ds) if (r.spec[k] == null && ds[k] != null && (k !== 'amp' && k !== 'kg')) r.spec[k] = ds[k];
    function no(x) { r.why = x; return r; }
    if (wanted(t)) return no('Gesuch');
    if (LEERB.test(t) && !LEERB.test(norm(o.q))) return no('Nur die leere Verpackung');
    if (STAND.test(it.title) && !FERN.test(it.title) && !STAND.test(o.q)) return no('Standmodell, nicht ferngesteuert');
    if (OTHER.test(t) && !OTHER.test(norm(o.q))) return no('Drohne, Boot, Bahn oder Spielzeug');
    var ar = o.area; if (it.board === 146 && !r.area) r.area = 'auto'; if ((it.board === 132 || it.board === 136) && !r.area) r.area = 'flug';
    if (it.board === 132 && !r.types.length) r.types = ['fz'];
    if (ar && r.area && r.area !== ar) return no({ auto: 'gehört zu Autos', flug: 'gehört zu Flugzeugen', heli: 'gehört zu Hubschraubern' }[r.area]);
    if (it.shop && r.types[0] === 'fz' && !STRONG.test(t) && !MODEL.test(t) && !r.spec.scale && !r.spec.span && !/ (?:rr|kit|bausatz|baukasten|epo|epp) /.test(t)) r.types = ['zub'];
    if (o.type) { if (r.types.length && r.types.indexOf(o.type) < 0) return no('anderes Teil'); if (!r.types.length && !T[o.type].w) return no('kein komplettes Modell'); if (!r.types.length && !T[o.type].w.test(d)) return no('anderes Teil'); }
    var j = all.replace(/ /g, ''), hit = w.filter(function (x) { return j.indexOf(x) >= 0; }).length;
    if (w.length && (it.src === 'ka' ? hit === 0 : hit < w.length)) return no('Suchwort fehlt');
    if (!w.length && it.src !== 'ka' && it.src !== 'rcn' && !it.shop && !/\brc\b|modell|lipo|servo|brushless|ferngesteuert/.test(all) && !r.area) return no('kein Modellbau');
    r.exact = hit === w.length;
    if (!o.broken && r.def) return no('defekt');
    var want = {}, qs = specs(norm(o.q)); for (k in o.spec) if (o.spec[k]) want[k] = o.spec[k];
    ['scale', 'cells', 'kv'].forEach(function (x) { if (qs[x] && !want[x]) want[x] = String(qs[x]); });
    if (qs.mah && !want.mah) want.mah = String(qs.mah * .95);
    for (k in want) { if (r.spec[k] == null) r.miss.push(k); else if (!fits(r.spec[k], want[k], k)) return no('andere Daten'); }
    if (o.min && it.price != null && it.price < +o.min) return no('zu günstig'); if (o.max && it.price > +o.max) return no('zu teuer');
    if ((o.ex || '').split(',').map(norm).some(function (x) { return x.trim() && all.indexOf(x.trim()) >= 0; })) return no('ausgeschlossen');
    return r;
  }
  function query(o) {   // Suchtext fuer die Portale
    var q = o.q.trim(), k = T[o.type]; if (!k) return q || T.fz.q[o.area];
    if (o.type === 'fz') return q || k.q[o.area];
    if (!q) return 'rc ' + k.q; return k.w.test(norm(q)) ? q : q + ' ' + k.q;
  }
  function known(q) { return CAR.test(norm(q)) || FLY.test(norm(q)) || HELI.test(norm(q)); }
  function tags(r) {
    var s = r.spec, x = [], n = function (v) { return v.toLocaleString('de-DE'); }, y = r.types;
    if (s.scale) x.push('1:' + s.scale); if (s.power) x.push({ bl: 'Brushless', br: 'Bürstenmotor', v: 'Verbrenner' }[s.power]);
    if (y.indexOf('akku') >= 0 || y.indexOf('esc') >= 0) { if (s.cells) x.push(s.cells + 'S'); } if (y.indexOf('akku') >= 0 && s.mah) x.push(n(s.mah) + ' mAh');
    if (y.indexOf('motor') >= 0 && s.kv) x.push(s.kv + ' kV'); if (y.indexOf('esc') >= 0 && s.amp) x.push(s.amp + ' A'); if (y.indexOf('servo') >= 0 && s.kg) x.push(n(s.kg) + ' kg');
    if (r.area === 'flug' && y.indexOf('fz') >= 0 && s.span) x.push(n(s.span) + ' m Spannweite'); if (y.indexOf('prop') >= 0 && s.prop) x.push(s.prop + ' Zoll'); return x;
  }
  function nums(x) {   // Artikelnummern der Hersteller, z. B. "Traxxas 6811R" -> TRX6811R
    var r = [], m, re = /\b(?:TRX|TRA|Traxxas)[\s\-#:]*(?:TRX|TRA)?[\s\-#]*(\d{4,6}[A-Z]{0,4})\b(?!\s*(?:mAh|kV|mm|U\/min|W\b|er\b|€|Ford|Chevy|Chevrolet|Volt))/gi, u = String(x || '');
    function add(k) { k = k.toUpperCase(); if (r.indexOf(k) < 0) r.push(k); }
    while ((m = re.exec(u))) if (!/(?:mah|kv|mm|er|g)$/i.test(m[1]) && !/^(?:19[5-9]\d|20[0-3]\d)$/.test(m[1]) && !/^\d000$/.test(m[1])) add('TRX' + m[1]);
    re = /\bARA?[\s-]?(\d{6})\b/g; while ((m = re.exec(u))) add('AR' + m[1]);
    re = /\b(LOS|AXI|EFL|HBZ)[\s-]?([A-Z]?\d{4,8}[A-Z]?)\b/g; while ((m = re.exec(u))) add(m[1] + m[2]);
    re = /\bOSH(M\d{4})\b/g; while ((m = re.exec(u))) add('OSH' + m[1]);
    re = /\b(BLH\d{4}|SPH\d{6}|SPM[A-Z]{1,3}\d{3,5}[A-Z0-9]*|EFL[A-Z]?\d{4}[A-Z0-9]*)\b/g; while ((m = re.exec(u))) add(m[1]);
    if (/multiplex|\bmpx\b/i.test(u)) { re = /#\s?(\d-\d{5}|\d{5,6})\b/g; while ((m = re.exec(u))) add('MPX' + m[1]); }
    return r;
  }
  var COL = [['klar', /\bklar\b|\bclear\b|unlackiert|unlac/], ['schwarz', /schwarz|\bblack\b|\bblk\b/], ['weiss', /weiss|\bwhite\b/], ['rot', /\brot\b|\bred\b/], ['blau', /\bblau|\bblue?\b/], ['gruen', /gruen|\bgreen\b/], ['gelb', /\bgelb|yellow/], ['orange', /orange/], ['silber', /silber|silver/], ['grau', /\bgrau|gr[ae]y|gunmetal/], ['sand', /\bsand\b|\btan\b|beige/], ['braun', /braun|brown/], ['chrom', /chrom/], ['lila', /\blila|purple|violett/], ['pink', /pink/]];
  function sameLook(a, b) {   // gleiche Nummer, aber andere Farbe ist ein anderer Artikel
    var c = function (x) { var t = norm(x); return COL.filter(function (k) { return k[1].test(t); }).map(function (k) { return k[0]; }).sort().join(); }; return c(a) === c(b);
  }
  function price(text) {   // Preis aus einem Forenbeitrag: nur eindeutig, sonst Spanne
    var a = [], m, re = /(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:,(\d{2})|,-+)?\s*(?:€|EUR\b|Euro\b)|(?:€|\bEUR|\bVB|\bVHB|\bPreis:?)\s*(\d{1,3}(?:\.\d{3})+|\d{2,5})\b/gi;
    while ((m = re.exec(text))) { if (/(?:versand|porto|neupreis|np|dhl|hermes)[^.\n\d]{0,18}$/i.test(text.slice(Math.max(0, m.index - 30), m.index))) continue; if (/^\s*(?:versand|porto)/i.test(text.slice(re.lastIndex))) continue; var v = +(m[1] || m[3]).replace(/\./g, ''); if (v && a.indexOf(v) < 0) a.push(v); } return a;
  }
  return { T: T, norm: norm, judge: judge, filters: filters, query: query, known: known, areaOf: function (q) { return area(norm(q)); }, tags: tags, nums: nums, sameLook: sameLook, price: price, broken: broken, tuning: function (t) { return /\bgpm\b|hot racing|\brpm\b|\bm2c\b|pro ?line|jconcepts|exotek|\balu(?:minium)?\b|\b(?:6061|7075)\b|aufhaengung|\bsuspension|upgrade ?(?:set|kit)|\bdogbones?\b|\bcage\b/.test(t); }, strong: function (t) { return STRONG.test(t) || /\b(?:bausatz|baukasten|rr|bk|kit)\b/.test(t); }, words: words };
})();
if (typeof module !== 'undefined') module.exports = RC;
