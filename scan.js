(function () {
  /* Liest die Treffer-Kacheln einer Ergebnisliste. Je Anzeige werden alle Links gesammelt und
     der groesste umgebende Kasten ohne fremde Anzeigen-Links ausgewertet. Gibt JSON zurueck. */
  if (window.__ffOld) return JSON.stringify({ items: [], wait: true });   // noch die vorige Seite
  var host = location.hostname.replace(/^(www|m|de-de)\./, '');
  var ITEM = {
    'kleinanzeigen.de': /\/s-anzeige\/(?:[^\/?#]+\/)?(\d{6,})/,
    'ebay.de': /\/itm\/(?:[^\/?#]+\/)?(\d{9,})/,
    'vinted.de': /\/items\/(\d+)/,
    'shpock.com': /\/i\/([A-Za-z0-9_-]{8,})/,
    'facebook.com': /\/marketplace\/item\/(\d+)/,
    'markt.de': /\/a\/([0-9a-f]{6,})/,
    'quoka.de': /\/(?:[^?#]*?)(?:anzeige[_-]?|\/a?)(\d{6,})/
  }[host];
  var out = { items: [], blocked: false, empty: false, wait: document.readyState === 'loading', setup: /\/(login|cookie\/consent|checkpoint)/.test(location.pathname) };
  var body = (document.body && document.body.innerText) || '';
  var head = document.title + ' ' + body.slice(0, 3000);
  if (/ich bin kein roboter|captcha|zugriff verweigert|access denied|unusual traffic|pardon our interruption|dass sie ein mensch sind|ip-bereich.*gesperrt|just a moment/i.test(head)) out.blocked = true;
  if (/keine (?:passenden )?(?:ergebnisse|anzeigen|treffer|artikel|angebote)[^.\n]{0,60}gefunden|(?:^|\s)0 ergebnisse|es wurden leider keine|keine ergebnisse\s+leider konnten wir nicht|nichts gefunden/i.test(body.slice(0, 6000))) out.empty = true;
  // Beschreibungstext einer einzelnen Anzeige (nur auf Wunsch des Nutzers geladen)
  function plain(h) { var d = new DOMParser().parseFromString(String(h).replace(/<br\b[^>]*>|<br\b[^>]*$/gi, '\n'), 'text/html'); return (d.body.textContent || '').trim(); }
  if (/(^|\.)ebaydesc\.(com|de)$/.test(location.hostname)) { out.items = body.trim() ? [{ detail: body.trim().slice(0, 6000) }] : []; return JSON.stringify(out); }
  if (!ITEM) return JSON.stringify(out);
  if (ITEM.test(location.pathname)) {
    var D = '', fr = document.querySelector('iframe[src*="ebaydesc"]');
    ['#viewad-description-text', '[itemprop="description"]', '[data-testid*="description"]', '[class*="item-condition"]', '[class*="description"]'].some(function (q) { Array.prototype.forEach.call(document.querySelectorAll(q), function (e) { var x = (e.innerText || '').trim(); if (x.length > 15 && D.indexOf(x) < 0) D += x + '\n'; }); return D.length > 40; });
    if (!D) Array.prototype.forEach.call(document.querySelectorAll('meta[property="og:description"],meta[name="description"]'), function (e) { if (!D) D = e.content || ''; });
    if (D || fr) out.items = [{ detail: D.slice(0, 6000), next: fr ? fr.src : '' }];
    return JSON.stringify(out);
  }

  function num(s) {
    s = String(s).replace(/\s/g, '');
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    var v = parseFloat(s);
    return isFinite(v) ? v : null;
  }
  function key(h) { var m = String(h).match(ITEM); return m ? m[1] : null; }
  var N = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  var PRICE = new RegExp('(?:(?:EUR|€)\\s*' + N + ')|(?:' + N + '\\s*(?:€|EUR))', 'g');

  var groups = {}, order = [];
  Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
    var k = key(a.href); if (!k) return;
    if (!groups[k]) { groups[k] = { as: [], boxes: [] }; order.push(k); }
    groups[k].as.push(a);
    var el = a, box = a;
    for (var d = 0; d < 12 && el && el !== document.body; d++) {
      if ((el.textContent || '').length > 4000) break;
      var other = Array.prototype.some.call(el.querySelectorAll('a[href]'), function (x) { var q = key(x.href); return q && q !== k; });
      if (other) break;
      box = el; el = el.parentElement;
    }
    var g = groups[k];
    if (g.boxes.every(function (b) { return !b.contains(box); })) {
      g.boxes = g.boxes.filter(function (b) { return !box.contains(b); });
      g.boxes.push(box);
    }
  });

  order.slice(0, 120).forEach(function (k) {
    var g = groups[k], t = g.boxes.map(function (b) { return b.innerText || ''; }).join('\n')
      .replace(/[\u00a0\u202f]/g, ' ').replace(/[ \t]+/g, ' ');
    var lines = t.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var it = { id: k, url: g.as[0].href.split('#')[0] };
    if (host !== 'kleinanzeigen.de') it.url = it.url.split('?')[0];

    // Titel: Ueberschrift > title-Attribut > laengste sinnvolle Zeile
    var title = '', sub = '';
    g.boxes.forEach(function (b) {
      var h = b.querySelector('.s-card__title,.s-item__title,h2,h3,h4,[data-testid*="title"],[class*="title"]');
      if (!title && h) title = (h.innerText || h.textContent || '').trim().split('\n')[0];
    });
    if (host === 'vinted.de') {
      g.as.forEach(function (a) {
        var s = a.getAttribute('title') || a.getAttribute('aria-label') || '';
        if (s.length > sub.length) sub = s;
      });
      g.boxes.forEach(function (b) {
        var im = b.querySelector('img[alt]'); if (im && im.alt.length > sub.length) sub = im.alt;
      });
      if (sub) title = sub.split(/, (?:Marke|Zustand|Größe|brand|condition):/i)[0].replace(/, \d[\d.,]* ?€.*$/, '');
    }
    if (/^(spotlight-bereich|hervorgehoben|ergebnisse|weitere anzeigen|alternative anzeigen)/i.test(title)) title = '';
    PRICE.lastIndex = 0;
    if (!title || title.replace(PRICE, '').trim().length < 3) {
      title = lines.filter(function (l) {
        PRICE.lastIndex = 0;
        return l.length > 3 && !PRICE.test(l) && !/^(heute|gestern|vor \d|\d{5} |\d+ km|neu$|sehr gut|gut$|zufriedenstellend|verkauft|gesponsert|anzeige$|hervorgehoben|spotlight|top$)/i.test(l);
      }).slice(0, host === 'facebook.com' || host === 'shpock.com' ? 1 : 9)
        .sort(function (x, y) { return y.length - x.length; })[0] || '';
    }
    title = title.replace(/^(neues angebot|new listing)\s*/i, '').replace(/\s*wird in neuem fenster.*$/i, '').trim();
    if (host === 'shpock.com' && (!title || /^\d{4,5} \S|^(?:hol dir die app|lade dir|gehe zum|startseite)/i.test(title))) {   // kurzer Titel: aus der Adresse nehmen
      title = decodeURIComponent((String(it.url).match(/\/i\/[^\/]+\/([^\/?#]+)/) || [])[1] || '').replace(/-+/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); });
    }
    if (!title || /^shop on ebay$/i.test(title)) return;
    it.title = title.slice(0, 160);

    // Preis: erster Betrag, Versand- und Durchgestrichen-Preise ueberspringen
    var strike = {};
    g.boxes.forEach(function (b) {
      Array.prototype.forEach.call(b.querySelectorAll('s,del,strike,[class*="strikethrough"],[class*="old-price"]'), function (e) {
        strike[(e.innerText || '').replace(/\s/g, '')] = 1;
      });
    });
    var m, prices = [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      if (/versand|lieferung|shipping|zustellung|käuferschutz/i.test(l) || strike[l.replace(/\s/g, '')]) {
        PRICE.lastIndex = 0;
        if ((m = PRICE.exec(l)) && /versand|lieferung|shipping/i.test(l)) it.ship = num(m[1] || m[2]);
        continue;
      }
      if (l === it.title) continue;
      PRICE.lastIndex = 0;
      while ((m = PRICE.exec(l))) prices.push(num(m[1] || m[2]));
    }
    if (prices.length) it.price = prices[0];
    if (/zu verschenken|(^|\n)\s*(gratis|kostenlos|verschenke)\s*(\n|$)/i.test(t) && it.price == null) it.price = 0;
    if (/\bVB\b|preisvorschlag|verhandlungsbasis/i.test(t)) it.vb = true;
    if (/\d+ gebote?\b|noch \d+ ?(?:t|tage?|std|min)/i.test(t)) it.auction = true;
    if (/kostenlos(?:er|e)? (?:versand|lieferung)|gratisversand/i.test(t)) it.ship = 0;
    else if (it.ship == null && /versand möglich/i.test(t)) it.canShip = true;

    // Ort, Entfernung, Datum
    g.boxes.forEach(function (b) {   // Kleinanzeigen: eigenes Orts-Element, auch "30159 Mitte (5 km)"
      var o = b.querySelector('[class*="info--location"],.aditem-main--top--left');
      if (o && !it.ort) it.ort = o.innerText.trim().replace(/\s+/g, ' ').slice(0, 60);
    });
    if (it.ort) {
      if ((m = it.ort.match(/^(\d{5})\s+(.*)$/))) { it.plz = m[1]; it.ort = m[2]; }
    } else if ((m = t.match(/\b(\d{5})\s+([A-ZÄÖÜ][^\n(,|]{1,40})/))) { it.plz = m[1]; it.ort = m[2].trim(); }
    else if (host === 'facebook.com') { var last = lines[lines.length - 1] || ''; if (last !== it.title && !/\d+ ?€/.test(last)) it.ort = last.slice(0, 40); }
    if (it.ort && (m = it.ort.match(/^(.*?)\s*\(?(?:ca\. )?(\d+(?:,\d)?)\s*km\)?$/))) { it.ort = m[1].trim(); it.km = num(m[2]); }
    if (it.km == null && (m = t.match(/(\d+(?:,\d)?)\s*km\b/)) && !/km\s*(?:laufleistung|gelaufen)/i.test(t) && host !== 'ebay.de') {
      var kl = lines.filter(function (x) { return /^\(?(?:ca\. )?(?:.{0,40}\()?\d+(?:,\d)? km\)?$/.test(x) && x !== it.title; })[0];
      if (kl) it.km = num(kl.match(/(\d+(?:,\d)?) km/)[1]);
    }
    if ((m = t.match(/\b(Heute|Gestern)\b,?\s*(\d{1,2}:\d{2})?/i))) it.date = (m[1] + ' ' + (m[2] || '')).trim();
    else if ((m = t.match(/\b(\d{2}\.\d{2}\.\d{4})\b/))) it.date = m[1];
    // eBay, verkaufte Artikel: "Verkauft 12. Dez. 2026"
    if ((m = t.match(/(?:Verkauft|Beendet|Sold)\s*:?\s*(?:am\s+)?(\d{1,2})\.?\s*([A-Za-zä]{3})[a-zä]*\.?\s*,?\s*(\d{4})/i))) {
      var mo = ['jan', 'feb', 'mär|mrz|mar', 'apr', 'mai|may', 'jun', 'jul', 'aug', 'sep', 'okt|oct', 'nov', 'dez|dec'];
      for (var q = 0; q < 12; q++) if (new RegExp('^(' + mo[q] + ')', 'i').test(m[2])) { it.date = ('0' + m[1]).slice(-2) + '.' + ('0' + (q + 1)).slice(-2) + '.' + m[3]; it.sold = true; }
    }
    if (/(^|\n)(gesponsert|anzeige|top|sponsored)(\n|$)/i.test(t)) it.ad = true;

    // Bild
    var img = null;
    g.boxes.forEach(function (b) {
      Array.prototype.forEach.call(b.querySelectorAll('img'), function (im) {
        if (img) return;
        var s = im.getAttribute('data-src') || im.getAttribute('data-imgsrc') || im.getAttribute('src') || '';
        if (!/^https/.test(s)) s = (im.getAttribute('srcset') || '').split(/[ ,]/)[0];
        if (/^https/.test(s) && !/\.svg|avatar|icon|logo|pixel/i.test(s)) img = s;
      });
    });
    if (img) it.img = img;
    if (host === 'kleinanzeigen.de') g.boxes.forEach(function (b) {   // Anfang der Beschreibung steht in den Suchmaschinen-Daten der Kachel
      var c = b.closest('article,li') || b, s = c.querySelector('script[type*="ld"]'); if (!s || it.desc) return;
      try { it.desc = plain(JSON.parse(s.textContent).description || '').slice(0, 700); } catch (e) { }
    });
    if (it.price != null || it.vb) out.items.push(it);
  });

  // Facebook mobil: Kacheln ohne Links (Preis in h2, dann Titel, dann Ort). Antippen oeffnet spaeter die Trefferliste.
  if (host === 'facebook.com' && !out.items.length) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-focusable="true"]'), function (b) {
      var im = b.querySelector('img'), h = b.querySelector('h2'), T = (b.innerText || '').replace(/[\u00a0\u202f]/g, ' ');
      if (!im || !h || T.length > 300) return;
      var L = T.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), i = -1, m;
      L.some(function (x, n) { PRICE.lastIndex = 0; if (PRICE.test(x) || /^(kostenlos|gratis)$/i.test(x)) { i = n; return true; } return false; });
      if (i < 0) return;
      PRICE.lastIndex = 0; m = PRICE.exec(L[i]);
      var r = L.slice(i + 1).filter(function (x) { PRICE.lastIndex = 0; return !PRICE.test(x); });
      if (!r.length) return;
      var src = im.src || '', it = { id: (src.split('?')[0].split('/').pop() || r[0]) + '', url: location.href, list: true, title: r[0], price: m ? num(m[1] || m[2]) : 0 };
      if (r[1]) it.ort = r[1].replace(/, [A-Z]{2}$/, '');
      if (/^https/.test(src)) it.img = src;
      out.items.push(it);
    });
  }
  if (out.empty && host === 'markt.de') out.items = [];   // zeigt sonst beliebige andere Anzeigen
  return JSON.stringify(out);
})();
