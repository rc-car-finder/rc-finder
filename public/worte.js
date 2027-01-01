// Suche in den Treffern: deutsches und englisches Wort fuer dasselbe Teil. Nur ganze Woerter, "Daempferoel" bleibt Daempferoel.
const WORTE = (() => {
  const G = [
    [/^(?:querlenker|(?:a ?|suspension)?arms?)$/, /querlenker|\b(?:suspension|trailing|control|upper|lower|front|rear|a) arms?\b|schwing(?:e|arm)/],
    [/^(?:(?:stoss)?daempfer|shocks?|dampers?)$/, /daempfer|\bshocks?\b|\bdampers?\b/],
    [/^(?:stossstangen?|stossfaenger|bumper|rammer|rammschutz)$/, /stossstange|stossfaenger|\bbumpers?\b|\brammer|rammschutz/],
    [/^(?:(?:motor)?ritzel|pinions?)$/, /ritzel|\bpinions?\b/],
    [/^(?:hauptzahnrad|spur(?:gear)?)$/, /hauptzahnr|\bspur ?gears?\b/],
    [/^(?:antriebswellen?|kardan(?:welle|wellen)?|cvds?|driveshafts?)$/, /antriebswelle|kardan|\bcvds?\b|\bdrive ?shafts?\b/],
    [/^(?:karosserien?|karo|body)$/, /karosserie|\bkaro\b|\bbody\b/],
    [/^(?:(?:kugel)?lager|bearings?)$/, /lager\b|lagersatz|\bbearings?\b/],
    [/^(?:schrauben?|screws?)$/, /schraube|\bscrews?\b/],
    [/^(?:(?:daempfer)?federn?|springs?)$/, /federn?\b|\bsprings?\b/],
    [/^(?:achsschenkel|lenkhebel|knuckles?)$/, /achsschenkel|lenkhebel|\bknuckles?\b|steering blocks?/],
    [/^(?:reifen|tires?|tyres?)$/, /reifen|\bty?ires?\b|\btyres?\b/], [/^(?:felgen?|wheels?|rims?)$/, /felge|\bwheels?\b|\brims?\b/],
    [/^(?:rotorblaetter|rotorblatt|rotorblades?)$/, /rotorbl(?:ae|a)tt|(?:main|tail|rotor) blades?\b/],
    [/^(?:(?:kabinen)?haube|canopy)$/, /haube|\bcanopy\b/], [/^(?:heckrohr|heckausleger|tailboom)$/, /heckrohr|heckausleger|\btail ?boom\b/],
    [/^(?:taumelscheibe|swashplate)$/, /taumels?ch?eibe|\bswash ?plate\b/], [/^(?:fahrwerk|landegestell)$/, /fahrwerk|landegestell|\blanding (?:gear|skids?)\b/],
    [/^(?:propeller|luftschrauben?|props?)$/, /propeller|luftschraube|\bprops?\b/], [/^(?:getriebe|gearbox)$/, /getriebe|\bgear ?box\b/],
    [/^(?:regler|esc)$/, /regler|\besc\b/], [/^(?:differen[tz]ial|diff)$/, /differen[tz]ial|\bdiffs?\b/],
    [/^(?:vorne?|vordere?r?|front)$/, /\bvorne?\b|\bvordere?|\bfront|\bvo\b|\bv h\b/], [/^(?:hinten|hintere?r?|rear)$/, /\bhinten\b|\bhintere?|\brear\b|\bhi\b|\bv h\b/],
    [/^(?:oben|obere?r?|upper)$/, /\boben\b|\bobere?|\bupper\b/], [/^(?:unten|untere?r?|lower)$/, /\bunten\b|\buntere?|\blower\b/],
    [/^(?:links|linker?|left)$/, /\blinks\b|\blinke|\bleft\b/], [/^(?:rechts|rechter?|right)$/, /\brechts\b|\brechte|\bright\b/]
  ], flach = s => RC.norm(s || '').replace(/[^a-z0-9]/g, '');
  const teile = s => String(s || '').trim().split(/\s+/).map(flach).filter(Boolean).map(w => [w, (G.find(g => g[0].test(w)) || [])[1]]);   // Eingabe zerlegen
  const drin = (i, W) => { const n = i.such ??= RC.norm(i.title), t = i.flach ??= flach(i.title) + ' ' + (i.nr || []).join(' ').toLowerCase(); return W.every(([w, r]) => t.includes(w) || !!r && r.test(n)); };
  // "Traxxas Slash Querlenker vorne" -> "Querlenker vorne": was neben dem Modell als genaues Teil genannt ist
  const ALLG = /^(?:ersatzteile?|teile?|zubehoer|gebraucht\w*|neue?|kaufen|suche|originale?|tuning|tuningteile|antrieb|modell\w*|autos?|buggy|truggy|truck|crawler|flugzeuge?|flieger|heli|helikopter|hubschrauber|fuer|vom|und|oder|mit|ohne|sets?|komplett|bausatz|brushless|brushed|elektro|nitro|verbrenner|blx|vxl|rtr|pnp|bnf|arf|kit|mega|exb|trx)$/;
  const GROB = /^(?:fz|motor|esc|servo|akku|lader|funk|reifen|prop|rotor)$/, LAGE = /^(?:vorne?|vordere?r?|front|hinten|hintere?r?|rear|oben|obere?r?|upper|unten|untere?r?|lower|links|linker?|left|rechts|rechter?|right)$/;
  // nur echte Teilewoerter, keine Modellzusaetze wie "Hoss" oder "Smart"
  const TEIL = /(?:halter(?:ung)?|platten?|wellen?|raed?er|rad|stifte?|stangen?|streben?|gehaeuse|deckel|abdeckung|buegel|bruecken?|kappen?|huelsen?|mitnehmer|schutz|clips?|splinte?|muttern?|bolzen|gelenke?|pfannen?|k(?:o|oe)pfe?|hebel|riemen|fluegel|finnen?|kufen?|spinner|tank|auspuff|kruemmer|vergaser|kerzen?|ruder|leitwerke?|scheiben?|buchsen?|dichtung(?:en)?|oel|luefter|kuehlkoerper|schwimmer|rahmen|spoiler|aufkleber|dekor|gestaenge|scharniere?|kabel|stecker|freilauf|diff|flaechen?|chassis|saver|horn)$/;
  const istTeil = w => G.some(g => g[0].test(w)) || TEIL.test(w) || Object.keys(RC.T).some(k => !GROB.test(k) && RC.T[k].w && RC.T[k].w.test(' ' + w + ' '));
  const rest = (q, fm, art) => {
    if (!fm || art == null || GROB.test(art)) return ''; const n = ' ' + RC.norm(fm.m.n + ' ' + MODELLE.name(fm)) + ' ', v = (fm.m.v || []).map(x => x[1]);
    const L = String(q).trim().split(/\s+/).filter(w => { const x = RC.norm(w).trim(); return x.length > 2 && !/\d/.test(x) && !ALLG.test(x) && !n.includes(x) && !fm.m.re.test(' ' + x + ' ') && !v.some(r => r.test(' ' + x + ' ')) && (LAGE.test(flach(w)) || istTeil(flach(w))); });
    return L.some(w => !LAGE.test(flach(w))) ? L.join(' ') : '';
  };
  const ohneLage = s => String(s).split(/\s+/).filter(w => !LAGE.test(flach(w))).join(' ');
  return { teile, drin, rest, ohneLage };
})();
if (typeof module !== 'undefined') module.exports = WORTE;
