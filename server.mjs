// RC-Finder: kleine Website auf dem eigenen PC. Laedt Trefferseiten in einem unsichtbaren Chrome und reicht sie an die Seite weiter.
import { hol } from './netz.mjs';
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { SHOPS, parse } from './shops.mjs'; import * as plan from './plan.mjs'; import * as metz from './metz.mjs'; import * as ka from './ka.mjs'; import * as lh from './livehobby.mjs'; import * as woh from './woh.mjs'; import * as daten from './sichern.mjs'; import * as druck from './druck.mjs';
const DIR = path.dirname(fileURLToPath(import.meta.url)), PORT = +process.env.RC_PORT || 8710, HOME = 'http://localhost:' + PORT + '/';
const SCAN = fs.readFileSync(path.join(DIR, 'scan.js'), 'utf8'), sleep = ms => new Promise(r => setTimeout(r, ms));
const MAC = process.platform === 'darwin', CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', os.homedir() + '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));

// ---------- unsichtbarer Browser ----------
let br = null, idle = null, busy = 0;
async function browser() {
  if (br) return br;
  return br = (async () => {
    if (!CHROME) throw new Error('Chrome oder Edge nicht gefunden');
    const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'rcfinder-'));
    const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--window-size=1300,1000', '--lang=de-DE', 'about:blank'], { stdio: 'ignore' });
    p.on('exit', () => { br = null; setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 3 }); } catch { } }, 1500); });
    for (let i = 0; i < 60; i++) {
      await sleep(250);
      try { const port = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; await fetch(`http://127.0.0.1:${port}/json/version`); return { p, port }; } catch { }
    }
    p.kill(); throw new Error('Browser startet nicht');
  })().catch(e => { br = null; throw e; });
}
async function stopBrowser() { const b = br && await br.catch(() => null); br = null; if (b) b.p.kill(); }
const wait = []; let open = 0;
async function tab(fn, gone) {
  if (open >= 4) await new Promise(r => wait.push(r)); else open++;
  busy++; clearTimeout(idle);
  let t, b, ws;
  try {
    if (gone()) return;
    b = await browser(); t = await (await fetch(`http://127.0.0.1:${b.port}/json/new?about:blank`, { method: 'PUT' })).json();
    ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let n = 0; const P = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (P[m.id]) { P[m.id](m.result || {}); delete P[m.id]; } };
    const send = (method, params = {}) => new Promise(r => { const i = ++n; P[i] = r; setTimeout(() => r({}), 12000); ws.send(JSON.stringify({ id: i, method, params })); });
    return await fn(u => send('Page.navigate', { url: u }), async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true })).result?.value);
  } finally {
    try { ws?.close(); if (t) await fetch(`http://127.0.0.1:${b.port}/json/close/${t.id}`); } catch { }
    busy--; if (wait.length) wait.shift()(); else open--;
    if (!busy) idle = setTimeout(stopBrowser, 120000);
  }
}
const LEER = /^(?:es wurden )?(?:leider )?(?:keine|nichts) (?:ergebnisse|treffer|artikel|produkte|passend\w*|gefunden)|^(?:no results|nothing found)/i;   // Hinweistext einer Trefferseite, kein Angebot
export const empty = (o = {}) => ({ blocked: false, empty: false, ...o, items: (o.items || []).filter(i => !LEER.test(i.title || '')) });
async function page(url, gone, more) {
  const c = cache.get(url); if (c && Date.now() - c.t < 18e4) return structuredClone(c.h);
  const o = await load(url, gone, more); if (o && o.items.length && !gone()) { cache.set(url, { t: Date.now(), h: structuredClone(o) }); if (cache.size > 160) cache.delete(cache.keys().next().value); } return o;
}
function load(url, gone, more) {
  return tab(async (nav, ev) => {
    await nav(url); let o = empty(), last = -1, leer = 0; const fertig = url.includes('kleinanzeigen.de/');   // liefert die Liste schon fertig mit
    for (let i = 0; i < 12 && !gone(); i++) {
      await sleep(i ? 900 : fertig ? 900 : 1300); await ev('scrollTo(0,document.body.scrollHeight)');
      try { o = JSON.parse(await ev(SCAN)); } catch { continue; }
      leer = o.empty && !o.items.length ? leer + 1 : 0; if (o.blocked || leer > 1 || (o.empty && i > 1) || fertig && !o.wait && o.items.length || (o.items.length && o.items.length === last)) break;
      last = o.items.length;
    }
    if (more) o.next = await ev(`(document.querySelector('a[href*="seite:${more}/"]')||{}).href||''`);
    return empty(o);
  }, gone);
}

// ---------- RC-Network: Biete-Foren (einfache HTML-Seiten) ----------
const BOARD = { 132: 'biete-flugmodelle.132', 134: 'biete-antriebstechnik.134', 135: 'biete-rc-elektronik-zubeh%C3%B6r.135', 146: 'biete-rc-cars-funktionsmodelle.146', 136: 'biete-einzelteile-sonstiges.136' };
const cache = new Map(), RCN = 'https://www.rc-network.de';
const txt = s => String(s).replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, '\n').replace(/<[^>]*>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&(amp|lt|gt|quot|nbsp|euro|apos);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', euro: '€', apos: "'" })[n]).replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
async function shopPage(j) {
  const c = cache.get(j.url); if (c && Date.now() - c.t < 6e5) return empty({ items: c.h });
  const r = await hol(j.url, j.ms); if (!r.ok) throw new Error('HTTP ' + r.status);
  let t = '', ganz = true; const d = new TextDecoder();
  try { for await (const x of r.body) t += d.decode(x, { stream: true }); } catch (x) { if (t.length < 20000 || j.shop.json) throw x; ganz = false; }   // langsamer Shop: nehmen, was da ist
  const h = parse(t, j.shop, r.url); if (ganz) cache.set(j.url, { t: Date.now(), h }); return empty({ items: h });
}
async function get(u) {
  const c = cache.get(u); if (c && Date.now() - c.t < 6e5) return c.h;
  const r = await hol(u); if (!r.ok) throw new Error('HTTP ' + r.status);
  const h = await r.text(); cache.set(u, { t: Date.now(), h }); if (cache.size > 160) cache.delete(cache.keys().next().value); return h;
}
export function rcnParse(h, board) {
  return h.split(/<div class="structItem structItem--/).slice(1).map(b => {
    const m = b.match(/<a href="(\/threads\/[^"]*?\.(\d+)\/)"[^>]*data-tp-primary/), im = b.match(/classified-forums[\s\S]{0,400}?<img src="([^"]+)"/);
    if (!m || /structItem-status--(?:sticky|locked)/.test(b)) return null;
    const label = (b.match(/class="[^"]*\blabel\b[^"]*"[^>]*>([^<]*)/) || [])[1] || '', d = b.match(/data-timestamp="(\d+)"/);
    const t = b.slice(b.indexOf('data-tp-primary')); const title = txt(t.slice(t.indexOf('>') + 1, t.indexOf('</a>')));
    if (!title || /verkauft|erledigt|geschlossen/i.test(label + ' ' + title)) return null;
    const p = title.match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2})|,-)?\s*(?:€|EUR\b|Euro)/i);
    return { id: m[2], url: RCN + m[1], title, board, price: p ? +(p[1].replace(/\./g, '') + '.' + (p[2] || 0)) : null, ts: d ? d[1] * 1000 : 0, img: im ? new URL(im[1].replace(/&amp;/g, '&'), RCN).href : undefined };
  }).filter(Boolean);
}
async function rcn(boards) {
  const r = await Promise.allSettled(boards.flatMap(b => [1, 2, 3].map(async n => rcnParse(await get(`${RCN}/forums/${BOARD[b]}/${n > 1 ? 'page-' + n : ''}`), b))));
  const ok = r.filter(x => x.status === 'fulfilled'); if (!ok.length) throw r[0].reason;
  return empty({ items: ok.flatMap(x => x.value) });
}
async function rcnDetail(u) {
  const h = await get(u), a = h.indexOf('<div class="bbWrapper">'); if (a < 0) return { text: '' };
  const e = h.indexOf('</article>', a); return { text: txt(h.slice(a, e < 0 ? a + 20000 : e)).slice(0, 5000) };
}

// ---------- Suche ----------
const slug = s => s.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function jobs(p) {
  const q = p.q, e = encodeURIComponent, J = [], near = /^\d{5}$/.test(p.plz) && +p.km > 0;
  // Allgemeine Portale brauchen "rc", sonst kommt Spielzeug und echtes Autozubehoer
  const wide = /\brc\b|modell/i.test(q) || p.known ? q : 'rc ' + q;
  if (p.src.includes('ka')) {
    J.push(...ka.jobs(slug(q), p, near));
  }
  if (p.src.includes('rcn')) J.push({ src: 'rcn', boards: p.area === 'auto' ? [146, 134, 135] : p.area === 'flug' || p.area === 'heli' ? [132, 134, 135, 136] : [132, 146, 134, 135, 136] });
  if (p.src.includes('vinted')) J.push({ src: 'vinted', mail: true, url: `https://www.vinted.de/catalog?search_text=${e(wide)}&currency=EUR${p.min ? '&price_from=' + p.min : ''}${p.max ? '&price_to=' + p.max : ''}` });
  if (p.src.includes('shpock')) J.push({ src: 'shpock', url: 'https://www.shpock.com/de-de/results?q=' + e(wide) });
  if (p.src.includes('markt')) J.push({ src: 'markt', url: `https://www.markt.de/suche/${e(wide)}/${p.min || p.max ? `?minPrice=${p.min}&maxPrice=${p.max}` : ''}` });
  if (p.src.includes('vicasso') && p.model) J.push({ src: 'vicasso', own: 1 });
  const sq = p.shopq || q.replace(/^rc /i, '');   // Shops fuehren nur RC, das Wort stoert dort
  for (const k in SHOPS) if (p.src.includes(k) && (!p.area || !SHOPS[k].area || SHOPS[k].area === (p.area === 'heli' ? 'flug' : p.area))) J.push({ src: k, shop: SHOPS[k], url: SHOPS[k].url(e(sq)) });
  if (p.area !== 'auto') { if (p.src.includes('livehobby')) J.push({ src: 'livehobby', lh }); if (p.src.includes('woh')) J.push({ src: 'woh', lh: woh }); }
  // Teilesuche zu einem Modell: weitere Suchen bei Kleinanzeigen und den schnellen Shops
  for (const x of p.extra || []) {
    if (p.src.includes('ka')) J.push({ ...ka.jobs(slug(x), { ship: 1 })[0], x: 1, more: 0 });
    for (const k of ['kleinkram', 'rctech', 'berlinski', 'rbc', 'hoellein', 'f3x', 'voltmaster', 'lindinger', ...(p.model ? ['dedition'] : [])]) if (p.src.includes(k) && (!p.area || !SHOPS[k].area || SHOPS[k].area === (p.area === 'heli' ? 'flug' : p.area))) J.push({ src: k, x: 1, shop: SHOPS[k], url: SHOPS[k].url(e(x)) });
  }
  return J;
}
async function search(p, emit, gone) {
  const all = jobs(p), rows = {}; all.forEach((j, i) => (rows[j.x ? j.src + '+' + (j.src === 'ka' ? i % 2 : '') : i] ||= []).push(j));   // Zusatzsuchen je Portal nacheinander
  for (const j of all) emit({ src: j.src, start: 1 });
  await Promise.all(Object.values(rows).map(async row => { for (const j of row) if (!gone()) await one(j); }));
  async function one(j) {
    const t0 = Date.now(); try {
      if (j.own) return emit({ src: j.src, ...empty({ items: p.nr ? await plan.one(p.model, p.nr) : (await plan.stock(p.model)).filter(i => i.stock) }) });
      if (j.lh) {   // nur eigenes Verzeichnis, die Suche der Shops ist fuer Programme gesperrt oder laeuft nur im Browser
        emit({ src: j.src, part: true, ...empty({ items: j.lh.local(p.q) }) }); await j.lh.fresh(p.q, i => emit({ src: j.src, part: true, ...empty({ items: i }) })).catch(x => console.error(j.src, x.message)); return emit({ src: j.src, items: [] });
      }
      if (j.src === 'metz') {   // erst das eigene Verzeichnis, dann live
        const l = metz.local(p.q, true); if (l.length) emit({ src: 'metz', part: true, ...empty({ items: l }) });
        await metz.fresh(p.q, i => emit({ src: 'metz', part: true, ...empty({ items: i }) }), gone).catch(x => console.error('metz', x.message));
        try { return emit({ src: 'metz', ...await shopPage(l.length ? { ...j, ms: 10000 } : j) }); } catch (x) { if (!l.length) throw x; return emit({ src: 'metz', items: [] }); }
      }
      if (j.shop) {   // volle Trefferseite: bis zu zwei weitere nacheinander, nur bei der Hauptsuche
        let o = await shopPage(j); const [par, voll] = j.shop.seiten || [], da = new Set(o.items.map(i => i.id)); let neu = o.items.length;
        for (let n = 2; n <= 3 && par && !j.x && !p.nr && neu >= voll && !gone(); n++) {
          emit({ src: j.src, x: j.x, ...o, part: true }); try { o = await shopPage({ ...j, url: j.url + par + n }); } catch (x) { console.error(j.src, 'Seite ' + n, x.message); return emit({ src: j.src, x: j.x, items: [] }); }
          o = { ...o, items: o.items.filter(i => !da.has(i.id)) }; o.items.forEach(i => da.add(i.id)); neu = o.items.length;
        }
        return emit({ src: j.src, x: j.x, ...o });
      }
      if (j.boards) return emit({ src: j.src, ...await rcn(j.boards) });
      const near = /^\d{5}$/.test(p.plz) && +p.km > 0, mine = o => j.src === 'ka' ? { ...o, items: ka.pick(o.items, p, near) } : o;
      let o = await page(j.url, gone, j.more ? 2 : 0); if (!o) return;
      for (let n = 2; ; n++) {   // Seite fuer Seite, hoechstens bis j.more
        const next = n <= (j.more || 0) && o.next && new URL(o.next).hostname === 'www.kleinanzeigen.de' && !gone() ? o.next : ''; emit({ src: j.src, x: j.x, mail: !!j.mail, ...mine(o), part: !!next }); if (!next) break;
        o = await page(next, gone, n < j.more ? n + 1 : 0); if (!o) return emit({ src: j.src, x: j.x, items: [] });
      }
    } catch (x) { console.error(j.src, x.message); emit({ src: j.src, x: j.x, error: x.message, items: [] }); } finally { const s = Math.round((Date.now() - t0) / 1000); if (s >= 15) console.error(j.src, 'langsam:', s + ' s'); }
  }
}

// ---------- Webserver (nur dieser PC) ----------
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const FILES = Object.fromEntries(['index.html', 'app.js', 'rc.js', 'worte.js', 'laeden.js', 'katalog.js', 'nummern.js', 'modelle.js', 'plan.js', 'liste.js', 'wacht.js', 'lernen.js', 'sichern.js', 'druck.js', 'style.css', 'icon.svg'].map(f => ['/' + f, f])); FILES['/'] = 'index.html';
let pages = 0, bye = null;
const leave = () => { clearTimeout(bye); if (!pages) bye = setTimeout(quit, 300000); };
async function quit() { await stopBrowser(); process.exit(0); }
const srv = http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, HOME), json = (c, o) => { rs.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); rs.end(JSON.stringify(o)); };
  if (!['localhost:' + PORT, '127.0.0.1:' + PORT].includes(rq.headers.host) || rq.method !== 'GET' && !(rq.method === 'POST' && u.pathname === '/api/daten' && rq.headers['sec-fetch-site'] === 'same-origin' && rq.headers['content-type'] === 'application/json')) return json(403, {});
  if (u.pathname.startsWith('/api/') && !['same-origin', undefined].includes(rq.headers['sec-fetch-site'])) return json(403, {});   // keine fremden Seiten
  const stream = () => rs.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store' });
  const g = k => (u.searchParams.get(k) || '').trim(), int = k => /^\d{1,6}$/.test(g(k)) ? g(k) : '';
  if (u.pathname === '/api/alive') { stream(); rs.write(':ok\n\n'); pages++; clearTimeout(bye); rq.on('close', () => { pages--; leave(); }); return; }
  if (u.pathname === '/api/daten') try { return json(200, rq.method === 'POST' ? { ok: daten.sichern(await daten.lies(rq)) } : { an: daten.an, daten: daten.holen() }); } catch (x) { console.error('daten', x.message); return json(500, {}); }
  if (u.pathname === '/api/bestand') { const q = g('q').slice(0, 100); if (!q) return json(400, {}); const L = [...metz.local(q, true).map(o => [o, 'metz']), ...(lh.local(q) || []).map(o => [o, 'livehobby']), ...(woh.local(q) || []).map(o => [o, 'woh'])]; return json(200, { items: L.slice(0, 4000).map(([o, src]) => ({ src, shop: true, id: o.id, title: o.title, price: o.price, url: o.url })) }); }   // nur eigene Verzeichnisse, kein Abruf im Netz
  if (u.pathname === '/api/search') {
    const p = { q: g('q').slice(0, 100), model: g('model').slice(0, 100), nr: /^\d{6}$/.test(g('nr')) ? g('nr') : '', area: g('area'), plz: g('plz'), km: int('km'), min: int('min'), max: int('max'), shopq: g('shopq').slice(0, 100), extra: u.searchParams.getAll('x').slice(0, 6).map(x => x.trim().slice(0, 60)).filter(Boolean), ship: g('ship') === '1', known: g('known') === '1', src: g('src').split(',') };
    if (!p.q) return json(400, {});
    let off = false; rq.on('close', () => { off = true; }); stream();
    await search(p, o => { if (!off) rs.write('data: ' + JSON.stringify(o) + '\n\n'); }, () => off);
    if (!off) rs.end('event: done\ndata: {}\n\n'); return;
  }
  if (u.pathname === '/api/detail') {
    const m = g('url').match(/^https:\/\/www\.rc-network\.de\/threads\/[^\/?#]+\.\d+\/$/); if (!m) return json(400, {});
    try { return json(200, await rcnDetail(m[0])); } catch (x) { return json(502, { error: x.message }); }
  }
  if (u.pathname === '/api/druckteile') return json(200, druck.zeichnung(g('q').slice(0, 100)));
  if (u.pathname === '/api/druck') try {
    return json(200, { ...await druck.suche({ q: g('q').slice(0, 80), a: g('a'), k: g('k'), sort: g('sort'), from: +int('from') || 0 }), art: { ...Object.fromEntries(druck.ART.map(r => [r[0], r[1]])), ganz: 'Komplette Modelle zum Drucken', sonst: 'Sonstiges' }, tipp: druck.TIPP });
  } catch (x) { console.error('druck', x.message); return json(502, { error: x.message }); }
  if (u.pathname.startsWith('/api/plan')) try {
    const b = g('b'), id = g('id'), s = g('s');
    if (u.pathname === '/api/plan') return json(200, await plan.found(g('q').slice(0, 100), +int('from') || 0, g('was').slice(0, 100)));
    if (u.pathname === '/api/plan/blatt') return json(200, await plan.sheet(b, id, s));
    if (u.pathname === '/api/plan/bild') { const p = await plan.image(b, id, s); const B = await fs.promises.readFile(p); rs.writeHead(200, { 'content-length': B.length, 'content-type': p.endsWith('.png') ? 'image/png' : 'image/webp', 'cache-control': 'private, max-age=864000' }); return rs.end(B); }
  } catch (x) { console.error('plan', x.message); return json(x.message === 'unbekannt' ? 404 : 502, { error: x.message }); }
  const f = FILES[u.pathname]; if (!f) return json(404, {});
  rs.writeHead(200, { 'content-type': TYPE[path.extname(f)] + '; charset=utf-8', 'cache-control': 'no-cache', 'content-security-policy': "default-src 'self'; img-src https: data: 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'" });
  fs.createReadStream(path.join(DIR, 'public', f)).pipe(rs);
});
setTimeout(() => { metz.load(); druck.load(); lh.load(); woh.load(); }, 4000).unref();   // Verzeichnisse vorladen, damit die erste Suche nicht wartet
const show = () => { if (!process.env.RC_QUIET) (MAC ? spawn('open', [HOME], { stdio: 'ignore', detached: true }) : spawn('cmd', ['/c', 'start', '', HOME], { stdio: 'ignore', detached: true })).on('error', () => console.log('Bitte im Browser öffnen: ' + HOME)).unref(); };
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  srv.on('error', e => { if (e.code === 'EADDRINUSE') { show(); setTimeout(() => process.exit(0), 800); } else throw e; });   // laeuft schon: nur Seite oeffnen
  srv.listen(PORT, '127.0.0.1', () => { console.log('RC-Finder läuft auf ' + HOME + ' (Fenster schließen = beenden)'); show(); leave(); });
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, quit);
}
