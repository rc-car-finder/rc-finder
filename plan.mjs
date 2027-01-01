// Explosionszeichnungen: Modellseiten, Bilder und Teilenamen von Hobbies Direct (laut deren robots.txt erlaubt; ?diagram= ist gesperrt und wird nie abgerufen).
// Die Nummern im Bild liest Windows selbst. Alles landet im Ordner cache, damit jede Seite nur selten geladen wird.
import fs from 'node:fs'; import path from 'node:path'; import { execFile } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const DIR = path.dirname(fileURLToPath(import.meta.url)), C = path.join(DIR, 'cache'), H = 'https://hobbiesdirect.com.au/', CDN = 'https://cdn.hobbiesdirect.com.au/', DAY = 864e5; fs.mkdirSync(C, { recursive: true });
const rq = createRequire(import.meta.url), RC = globalThis.RC = rq('./public/rc.js'), MODELLE = rq('./public/modelle.js');
// eigene Zeichnungen (offizielle Hersteller-PDFs), fertig aufbereitet im Ordner data
const OWN = fs.readdirSync(path.join(DIR, 'data')).filter(d => fs.existsSync(path.join(DIR, 'data', d, 'plan.json'))).map(d => ({ ...JSON.parse(fs.readFileSync(path.join(DIR, 'data', d, 'plan.json'), 'utf8')), dir: path.join(DIR, 'data', d) }));
const passt = (o, f) => +(f.v >= 0 && !!o.v && f.m.v[f.v][0] === o.v);   // Zeichnung genau dieser Version zuerst
const meine = f => f ? OWN.filter(o => o.model === f.m.n || o.models?.includes(f.m.n)).sort((a, b) => passt(b, f) - passt(a, f) || (b.model === f.m.n) - (a.model === f.m.n)) : [];
const own = (b, id) => OWN.find(o => o.brand === b && o.id === id);
const run = {};   // gleiche Arbeit nie doppelt
function keep(name, days, make) {
  const f = path.join(C, name + '.json'); try { if (Date.now() - fs.statSync(f).mtimeMs < days * DAY) return Promise.resolve(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch { }
  return run[name] ||= make().then(o => { fs.writeFileSync(f, JSON.stringify(o)); return o; }).finally(() => delete run[name]);
}
async function get(u) { const r = await fetch(u, { signal: AbortSignal.timeout(40000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }
const un = h => h.replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\\\//g, '/');

const brands = () => keep('marken', 30, async () => Object.fromEntries([...(await (await get(H + 'parts')).text()).matchAll(/href="https:\/\/hobbiesdirect\.com\.au\/parts\/([a-z0-9-]+)-b(\d+)"/g)].map(m => [m[1], m[2]])));
const cars = b => brands().then(B => keep('marke-' + b, 14, async () => {
  const h = un(await (await get(`${H}parts/${b}-b${B[b]}`)).text()), o = {};
  for (const m of h.matchAll(/href="https:\/\/hobbiesdirect\.com\.au\/parts\/([^"]+)-p(\d+)"[^>]*>([\s\S]{0,6000}?)<\/a>/g)) { const n = (m[3].match(/ alt="([^"]+)"/) || [])[1]; o[m[2]] ||= { id: m[2], slug: m[1], n: '' }; if (n) o[m[2]].n = n; }
  return Object.values(o);
}));
let names = null; export const parts = async () => names ||= await keep('teile', 30, async () => {
  const L = [...(await (await get(H + 'sitemap.xml')).text()).matchAll(/https:\/\/[^<]*\/products-\d+\.xml/g)].map(m => m[0]), o = {};
  const next = async () => { for (let u; u = L.shift();) for (const m of (await (await get(u)).text()).matchAll(/<loc>https:\/\/hobbiesdirect\.com\.au\/products\/([^<]+)-(\d+)</g)) o[m[2]] = m[1]; };
  await Promise.all([next(), next(), next()]); return o;
});

export const key = s => String(s).toUpperCase().replace(/^ARR-/, '').replace(/^([A-Z]{2,4})-(?=\d)/, '$1').replace(/^ARA?(?=C?\d)/, 'AR').replace(/^TR[AX]-?(?=\d)/, '');
const look = s => key(s).replace(/O/g, '0').replace(/[IL|]/g, '1').replace(/S/g, '5').replace(/B/g, '8').replace(/Z/g, '2').replace(/[^A-Z0-9]/g, '');   // leicht verwechselte Zeichen
const show = s => key(s).replace(/^AR(?=C?\d)/, 'ARA');
function split(slug, brand) {   // "traxxas-steering-bellcrank-set-6845x" -> Nummer und Name
  const w = slug.split('-'); let n = w.pop(); while (w.length > 2 && !/\d{3}/.test(n) && /^[a-z0-9]{1,6}$/.test(n) && /\d{3}/.test(w[w.length - 1])) n = w.pop() + '-' + n;
  if (/^\d$|^[a-z]\d?$/.test(n) && /^\d{4,}/.test(w[w.length - 1])) n = w.pop() + '-' + n; if (/^(?:ara|los|axi|tlr|efl|hbz|spm|dyn)$/.test(w[w.length - 1]) && /^\d/.test(n)) n = w.pop() + '-' + n; if (/^(?:arr|tra)$/.test(w[w.length - 1])) w.pop();
  let t = w.join(' '); if (t.startsWith(brand.replace(/-/g, ' ') + ' ')) t = t.slice(brand.length + 1); return { nr: n, n: t };
}
const DE = [['hinge pins?', 'Querlenkerstifte'], ['stainless steel', 'Edelstahl'], ['carbon fib(?:re|er)', 'Carbon'], ['clutch bells?', 'Kupplungsglocke'], ['roll cages?', 'Überrollkäfig'], ['heat ?sinks?', 'Kühlkörper'], ['cooling fans?', 'Lüfter'], ['tie rods?', 'Spurstange'], ['bevel gears?', 'Kegelrad'], ['(?:input|drive) gears?', 'Antriebszahnrad'], ['idler gears?', 'Zwischenrad'], ['universal joints?', 'Kreuzgelenk'], ['wheel bearings?', 'Radlager'], ['front or rear', 'vorne oder hinten'], ['front ?rear|front and rear', 'vorne und hinten'], ['mud ?guards?', 'Schmutzfänger'], ['battery (?:door|hatch|cover)', 'Akkuklappe'], ['motor (?:plate)', 'Motorplatte'], ['stop collars?', 'Stellringe'], ['suspension links?', 'Aufhängungsstreben'],
  ['suspension arm pin mount', 'Querlenkerstift-Halter'], ['suspension arms?', 'Querlenker'], ['suspension pins?', 'Querlenkerstifte'], ['(?:cap|button) head(?: machine)? screws?|bcs|chs', 'Schrauben'], ['countersunk(?: head)?(?: machine)? screws?|flat head screws?', 'Senkkopfschrauben'], ['(?:grub|set) screws?', 'Madenschrauben'], ['screw pins?', 'Schraubstifte'], ['screws?', 'Schrauben'], ['fine thread', ''], ['nyloc nuts?|lock ?nuts?', 'Stoppmuttern'], ['wheel nuts?', 'Radmuttern'], ['nuts?', 'Muttern'], ['washers?', 'Scheiben'],
  ['ball bearings?', 'Kugellager'], ['bearings?', 'Lager'], ['bushings?', 'Buchsen'], ['drive ?shafts?', 'Antriebswelle'], ['half ?shafts?', 'Halbwelle'], ['stub axles?', 'Radachse'], ['axle carriers?', 'Achsträger'], ['axles?', 'Achse'], ['shock shafts?', 'Kolbenstange Dämpfer'], ['shock towers?', 'Dämpferbrücke'], ['shock (?:springs?)', 'Dämpferfeder'], ['shock caps?', 'Dämpferkappe'], ['shocks?', 'Dämpfer'], ['springs?', 'Federn'], ['spur gears?', 'Hauptzahnrad'], ['pinion gears?', 'Ritzel'], ['(?:ring|crown) gears?', 'Tellerrad'], ['gear ?box(?:es)?', 'Getriebegehäuse'], ['gears?', 'Zahnräder'],
  ['limited slip differential', 'Sperrdifferential'], ['diff(?:erential)? case', 'Diffgehäuse'], ['diff(?:erential)?s?', 'Differential'], ['slipper clutch', 'Rutschkupplung'], ['bulk ?heads?', 'Bulkhead (Getriebeträger)'], ['steering bell ?cranks?', 'Lenkhebel'], ['steering blocks?', 'Achsschenkel'], ['steering links?', 'Lenkstange'], ['steering', 'Lenkung'], ['(?:castor|caster) blocks?', 'C-Hub'], ['hub carriers?', 'Radträger'], ['(?:turnbuckles?|camber links?|toe links?)', 'Spurstange'], ['sway bars?|anti ?roll bars?', 'Stabilisator'], ['body ?shell|body', 'Karosserie'], ['body mounts?', 'Karosseriehalter'], ['body clips?', 'Karosserieklammern'], ['posts?', 'Pfosten'], ['bumpers?', 'Stoßstange'], ['skid ?plates?', 'Unterfahrschutz'], ['chassis', 'Chassis'], ['braces?', 'Strebe'], ['wing', 'Spoiler'], ['wheel hex(?:es)?|hex hubs?', 'Radmitnehmer'], ['wheels?', 'Felgen'], ['ty?i?res?', 'Reifen'], ['motor mount', 'Motorhalter'], ['servo ?savers?', 'Servo-Saver'], ['servo horns?', 'Servohorn'], ['battery', 'Akku'], ['hold ?downs?', 'Halter'], ['receiver box', 'Empfängerbox'], ['receiver', 'Empfänger'], ['mounts?|holders?|retainers?', 'Halter'], ['rod ends?', 'Kugelpfannen'], ['(?:hollow )?balls?', 'Kugeln'], ['pivot', 'Lager'], ['o rings?', 'O-Ringe'], ['seals?', 'Dichtung'], ['gaskets?', 'Dichtung'], ['shafts?', 'Welle'], ['pins?', 'Stifte'], ['spacers?', 'Distanzstück'], ['dust boots?', 'Staubschutz'], ['antenna', 'Antenne'], ['covers?', 'Abdeckung'], ['housing|case', 'Gehäuse'], ['plates?', 'Platte'], ['decals?|stickers?', 'Aufkleber'], ['tool', 'Werkzeug'], ['rebuild kit', 'Reparatursatz'],
  ['rims?', 'Felgen'], ['fenders?', 'Kotflügel'], ['brakes?', 'Bremse'], ['clutch', 'Kupplung'], ['transmission', 'Getriebe'], ['exhaust', 'Auspuff'], ['linkages?', 'Gestänge'], ['links?', 'Strebe'], ['suspension', 'Aufhängung'], ['pinions?', 'Ritzel'], ['fans?', 'Lüfter'], ['hubs?', 'Nabe'], ['inserts?', 'Einlagen'], ['collars?', 'Ringe'], ['roof', 'Dach'], ['cage', 'Käfig'], ['door', 'Klappe'], ['oil', 'Öl'], ['fuel tank', 'Kraftstofftank'], ['engine', 'Verbrennungsmotor'], ['assembly', 'Baugruppe'], ['hardware', 'Kleinteile'], ['flanged', 'mit Bund'], ['serrated', 'geriffelt'], ['threaded', 'mit Gewinde'], ['adjustable', 'einstellbar'], ['hardened', 'gehärtet'], ['shielded', 'staubgeschützt'], ['unpainted', 'unlackiert'], ['painted', 'lackiert'], ['clear', 'klar'], ['glued', 'verklebt'], ['complete', 'komplett'], ['rubber', 'Gummi'], ['foam', 'Schaumstoff'], ['silicone', 'Silikon'], ['brass', 'Messing'], ['titanium', 'Titan'], ['metal', 'Metall'], ['chrome', 'Chrom'], ['soft', 'weich'], ['medium', 'mittel'], ['hard', 'hart'], ['inner', 'innen'], ['outer', 'außen'], ['yellow', 'gelb'], ['purple', 'lila'], ['brown', 'braun'], ['with', 'mit'],
  ['front', 'vorne'], ['rear', 'hinten'], ['cent(?:re|er)', 'Mitte'], ['upper', 'oben'], ['lower', 'unten'], ['left(?: and)? right', 'links und rechts'], ['left', 'links'], ['right', 'rechts'], ['long', 'lang'], ['short', 'kurz'], ['heavy duty', 'verstärkt'], ['alumini?um', 'Alu'], ['steel', 'Stahl'], ['plastic', 'Kunststoff'], ['black', 'schwarz'], ['blue', 'blau'], ['red', 'rot'], ['green', 'grün'], ['gr[ae]y', 'grau'], ['white', 'weiß'], ['silver', 'silber'], ['pair', '(Paar)'], ['(\\d+)pcs?(?: total)?', '($1 Stück)'], ['w', 'mit'], ['and', 'und'], ['for', 'für'], ['set', 'Set']].map(([a, b]) => [new RegExp('(?<![\\wäöüß-])(?:' + a + ')(?![\\wäöüß-])', 'g'), b]);
// "hinten unten Querlenker (2 Stück)" -> "Querlenker hinten unten (2 Stück)"
const LAGE = /(^| )((?:(?:vorne|hinten|oben|unten|links|rechts|innen|außen|Mitte)(?: (?:und|oder))? )+)(?=\S)/, ENDE = /^(.*?)((?: (?:für|mit)(?= ).*| \((?:\d+ Stück|Paar)\).*)?)$/;
const PAAR = [['Stoßstange Halter', 'Stoßstangenhalter'], ['Querlenker Halter', 'Querlenkerhalter'], ['Karosserie Halter', 'Karosseriehalter'], ['Akku Halter', 'Akkuhalter'], ['Servo Halter', 'Servohalter'], ['Motor Halter', 'Motorhalter'], ['Dämpfer Halter', 'Dämpferhalter'], ['Spoiler Halter', 'Spoilerhalter'], ['Chassis Strebe', 'Chassisstrebe'], ['Chassis Platte', 'Chassisplatte'], ['Lenkung Gestänge', 'Lenkgestänge'], ['Getriebe Gehäuse', 'Getriebegehäuse'], ['Differential Gehäuse', 'Diffgehäuse'], ['Differential Zahnräder', 'Diffzahnräder'], ['Achse Gehäuse', 'Achsgehäuse'], ['Karosserie Stifte', 'Karosseriestifte'], ['Achse Welle', 'Achswelle'], ['Rad Lager', 'Radlager'], ['Dämpfer Kolben', 'Dämpferkolben'], ['Stabilisator Set', 'Stabilisator-Set']];
export const german = t => { for (const [a, b] of DE) t = t.replace(a, b); t = t.replace(/\s+/g, ' ').trim(); const e = ENDE.exec(t), m = LAGE.exec(e[1]); if (m && !/(?:und|oder) $/.test(m[2])) t = (e[1].slice(0, m.index) + ' ' + e[1].slice(m.index + m[0].length)).trim() + ' ' + m[2].trim() + e[2]; for (const [a, b] of PAAR) t = t.replace(a, b); return t.charAt(0).toUpperCase() + t.slice(1); };

const COLOR = /\s*[-(]?\s*(?:blue|red|green|black|orange|yellow|purple|pink|white|silver|gr[ae]y|gunmetal|bronze|tan|brown|gold)(?:\s*[\/&]\s*\w+)*\)?\s*$/i;
export async function list(q) {   // passende Fahrzeuge zum Suchtext
  const f = MODELLE.find(q); if (!f) return { cars: [] }; const B = await brands(), full = RC.norm(f.m.n).trim().replace(/ /g, '-'), b = Object.keys(B).sort((x, y) => y.length - x.length).find(x => full.startsWith(x + '-') || full.startsWith(x.split('-')[0] + '-') && x.split('-')[0].length > 2);
  if (!b) return { cars: [] }; const seen = new Set(), v = f.v >= 0 ? f.m.v[f.v] : null;
  let L = (await cars(b)).map(c => ({ ...c, t: RC.norm(c.n + ' ' + c.slug.replace(/-/g, ' ')) })).filter(c => f.m.re.test(c.t) && !(f.m.not && f.m.not.test(c.t)) && !(f.m.nix && f.m.nix.test(c.t)));
  if (v) { const hit = L.filter(c => v[1].test(c.t)), rest = L.filter(c => !f.m.v.some(x => x !== v && x[1].test(c.t))); L = hit.length ? hit : rest; }
  const mini = f.m.scale !== 16 && !/16/.test(q); if (mini) L = L.filter(c => !/\b1[\/ ]?16\b|^116 /.test(c.t));
  const old = c => +(c.t.match(/released (\d{4})/) || [])[1] || (/^\d{4}$/.test(c.slug.split('-').pop()) ? +c.slug.split('-').pop() : 9999);
  L.sort((x, y) => old(y) - old(x) || y.id - x.id);
  return { brand: b, cars: L.map(c => ({ id: c.id, n: (c.n || german(c.slug.replace(/-/g, ' '))).replace(COLOR, '').replace(/,? fully assembled.*$/i, '').slice(0, 110) })).filter(c => !seen.has(c.n.toLowerCase()) && seen.add(c.n.toLowerCase())).slice(0, 40) };
}
const sane = (b, id) => /^[a-z0-9-]{2,40}$/.test(b) && /^\d{1,12}$/.test(id);
async function find(b, id) { if (!sane(b, id) || !(b in await brands())) throw new Error('unbekannt'); const c = (await cars(b)).find(x => x.id === id); if (!c) throw new Error('unbekannt'); return c; }
export async function car(b, id) {   // Blaetter und Teileliste eines Fahrzeugs
  const c = await find(b, id), o = await keep('modell-' + id, 60, async () => {
    const h = un(await (await get(`${H}parts/${c.slug}-p${id}`)).text()), seen = new Set(), i = h.indexOf('"parts":{"');
    return { sheets: [...h.matchAll(/"id":(\d+),"name":"([^"]*)","thumbnail":\{"src":"[^"]*","path":"(fitment-images\/diagrams\/\d+\/[^"]+)"/g)].filter(m => !seen.has(m[1]) && seen.add(m[1])).map(m => ({ id: m[1], n: m[2], p: m[3] })), parts: i < 0 ? {} : JSON.parse(h.slice(i).match(/"parts":(\{.*?\})/)[1]) };
  });
  return { ...o, url: `${H}parts/${c.slug}-p${id}` };
}
const SHEET = { front: 'Vorderachse', rear: 'Hinterachse', chassis: 'Chassis', body: 'Karosserie', transmission: 'Getriebe', driveshaft: 'Antriebswellen', driveshafts: 'Antriebswellen', truck: 'Ganzes Fahrzeug', car: 'Ganzes Fahrzeug', shocks: 'Dämpfer', shock: 'Dämpfer', diffs: 'Differentiale', differentials: 'Differentiale', differential: 'Differential', wheels: 'Räder', 'body and wheels': 'Karosserie und Räder', 'body & wheels': 'Karosserie und Räder', steering: 'Lenkung', axle: 'Achse', axles: 'Achsen', 'front axle': 'Vorderachse', 'rear axle': 'Hinterachse', 'exploded view': 'Explosionszeichnung' };
export const sheets = async (b, id) => { const o = own(b, id); if (o) return { url: o.url, src: o.src, note: o.note, sheets: o.sheets.map(s => ({ id: s.id, n: s.n })) }; const c = await car(b, id); return { url: c.url, sheets: c.sheets.map(s => ({ id: s.id, n: SHEET[s.n.toLowerCase()] || s.n })) }; };
const pic = (b, id, s) => run['bild-' + s] ||= (async () => {
  const x = (await car(b, id)).sheets.find(x => x.id === s); if (!x) throw new Error('unbekannt'); const f = path.join(C, 'blatt-' + s + '.webp'); if (fs.existsSync(f) && fs.statSync(f).size > 1000) return f;
  const d = Buffer.from(await (await get(CDN + 'fit-in/3600x2400/' + x.p)).arrayBuffer()); if (d.length < 1000) throw new Error('Bild fehlt'); fs.writeFileSync(f, d); return f;
})().finally(() => delete run['bild-' + s]);
export const image = async (b, id, s) => { const o = own(b, id); if (!o) return pic(b, id, s); if (!o.sheets.some(x => x.id === s)) throw new Error('unbekannt'); return path.join(o.dir, s + '.png'); };
const WIN = process.platform === 'win32';
const ocr = (f, z) => new Promise((ok, no) => execFile(...(WIN ? ['powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(DIR, 'ocr.ps1'), f, String(z)]] : ['osascript', ['-l', 'JavaScript', path.join(DIR, 'ocr-mac.js'), f]]), { timeout: 60000, maxBuffer: 2e7, windowsHide: true }, (e, out, err) => e ? no(new Error('Texterkennung: ' + String(err).slice(0, 200))) : ok(out)));
export function place(out, known, all) {   // erkannte Woerter -> Teilenummern mit Position (Anteile der Bildgroesse)
  const L = out.trim().split(/\r?\n/), [W, Hh, turn] = L.shift().split(' ').map(Number), w = L.map(l => { const m = l.match(/^(-?\d+) (-?\d+) (\d+) (\d+) (.*)$/); return m && { x: +m[1], y: +m[2], w: +m[3], h: +m[4], t: m[5].replace(/^[^\w]+|[^\w]+$/g, '') }; }).filter(Boolean), r = [];
  const like = new Map(); for (const k of known.keys()) { const l = look(k); like.set(l, like.has(l) && like.get(l) !== k ? null : k); }
  const hit = t => { if (t.replace(/\D/g, '').length < 3) return null; const k = key(t); return known.has(k) || all.has(k) ? k : like.get(look(t)) || null; };
  for (let i = 0; i < w.length; i++) {
    const a = w[i], b = w[i + 1]; let k = hit(a.t), e = a;
    if (b && Math.abs(b.y - a.y) < a.h * .6 && b.x - a.x - a.w < a.h * .9 && b.x > a.x) { const j = hit(a.t + b.t); if (j && (!k || known.has(j) && !known.has(k))) { k = j; e = { ...a, w: b.x + b.w - a.x }; i++; } }
    if (k) { const a = (turn || 0) * Math.PI / 180, dx = e.x + e.w / 2 - W / 2, dy = e.y + e.h / 2 - Hh / 2;   // Windows liest das Bild gerade gedreht, Position zurueckdrehen
      r.push({ nr: k, x: (W / 2 + dx * Math.cos(a) - dy * Math.sin(a) - e.w / 2) / W, y: (Hh / 2 + dx * Math.sin(a) + dy * Math.cos(a) - e.h / 2) / Hh, w: e.w / W, h: e.h / Hh }); }
  }
  return { ratio: W / Hh, spots: r };
}
export async function sheet(b, id, s) {
  const o = own(b, id); if (o) { const x = o.sheets.find(x => x.id === s); if (!x) throw new Error('unbekannt'); return { ratio: x.ratio, found: x.parts.length, of: x.parts.length, spots: x.spots, parts: x.parts.map(nr => ({ nr, n: o.names[nr], en: '', alt: o.alt[nr], kin: o.kin.includes(nr) })) }; }
  const c = await car(b, id); if (!c.sheets.some(x => x.id === s)) throw new Error('unbekannt');
  const bau = async blind => {
    const [P, f] = await Promise.all([parts(), pic(b, id, s)]), known = new Map(), all = new Map();
    for (const k in P) if (P[k].startsWith(b.split('-')[0])) { const x = split(P[k], b); all.set(key(x.nr), x.n); }
    for (const k in c.parts) if (P[k] && c.parts[k].slice(1).map(String).includes(s)) { const x = split(P[k], b); known.set(key(x.nr), x.n); }
    let best = null; for (const z of blind ? [0] : WIN ? [1, 2] : [1]) { const o = blind ? { ratio: 1.5, spots: [] } : place(await ocr(f, z), known, all), n = new Set(o.spots.map(x => x.nr).filter(x => known.has(x))).size; if (!best || n > best.n) best = { ...o, n }; if (n >= known.size * .8) break; }
    const L = new Map(); for (const x of best.spots) L.set(x.nr, 1); for (const k of known.keys()) L.set(k, 1);
    return { ratio: best.ratio, found: best.n, of: known.size, spots: best.spots.map(x => ({ ...x, nr: show(x.nr) })), parts: [...L.keys()].map(k => ({ nr: show(k), n: german(known.get(k) || all.get(k) || ''), en: known.get(k) || all.get(k) || '' })).sort((x, y) => x.nr.localeCompare(y.nr, 'de', { numeric: true })) };
  };
  const d = await keep(`blatt-${id}-${s}`, 60, () => bau()).catch(e => { if (WIN) throw e; console.error('plan', e.message); return bau(true); });   // ohne Texterkennung wenigstens Bild und Teileliste
  return { ...d, parts: d.parts.map(x => x.en ? { ...x, n: german(x.en) } : x) };   // Name immer frisch uebersetzen, der Speicher haelt 60 Tage
}
export async function found(q, from, was = '') {   // nur Fahrzeuge mit Zeichnung; je Aufruf werden hoechstens acht Seiten geprueft
  const w = o => ['smart', 'night', 'v2'].filter(x => new RegExp('\\b' + x + '\\b', 'i').test(q + ' ' + was) && new RegExp('\\b' + x + '\\b', 'i').test(o.n)).length;   // genannte Ausfuehrung zuerst
  const O = meine(MODELLE.find(q)).sort((a, b) => w(b) - w(a)); if (O.length) return { brand: O[0].brand, cars: await Promise.all(O.map(async o => ({ id: o.id, n: o.n, ...await sheets(o.brand, o.id) }))), next: 0 };
  const l = await list(q), L = l.cars.slice(from, from + 8), out = []; let i = 0;
  const next = async () => { for (let k; (k = i++) < L.length;) try { const s = await sheets(l.brand, L[k].id); if (s.sheets.length) out[k] = { ...L[k], ...s }; } catch (e) { console.error('plan', e.message); } };
  await Promise.all([next(), next(), next()]); return { brand: l.brand, cars: out.filter(Boolean), next: from + 8 < l.cars.length ? from + 8 : 0 };
}
// vicasso24: Artikelseiten zu bekannten Teilenummern (Suche dort laut robots.txt nicht erlaubt, Artikelseiten schon)
async function article(nr, u) {
  const h = await (await get(u)).text(), g = r => (h.match(r) || [])[1], t = g(/<h1[^>]*>([\s\S]*?)<\/h1>/), p = g(/itemprop="price"\s*content="([\d.]+)"/) || g(/"price":\s*"?([\d.]+)/);
  return { id: nr, url: u, title: un(String(t || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim().replace(/\bLPR\b/, 'LRP') || 'LRP ' + nr, desc: 'LRP ' + nr, price: +p || null, img: (g(/property="og:image"[^>]*content="([^"]+)"/) || '').replace(/^http:/, 'https:') || undefined, stock: /btn-buy/.test(h) };
}
export async function stock(q, gone) {   // alle bekannten Artikel zum Modell, hoechstens alle drei Tage neu
  const o = meine(MODELLE.find(q)).find(o => Object.keys(o.shop).length); if (!o) return [];
  return keep('vicasso-' + o.id, 3, async () => { const K = Object.entries(o.shop), out = []; const next = async () => { for (let k; k = K.shift();) try { out.push(await article(...k)); } catch (e) { console.error('vicasso', k[0], e.message); } }; await Promise.all([next(), next(), next(), next()]); if (out.length < 10) throw new Error('kaum Artikel'); return out; });
}
export async function one(q, nr) { const o = meine(MODELLE.find(q))[0]; return o && o.shop[nr] ? [await article(nr, o.shop[nr])] : []; }
