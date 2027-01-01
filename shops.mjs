// Neuware aus RC-Shops: je Shop eine oeffentliche Suchseite. Nur Shops, deren robots.txt die Suche nicht ausschliesst.
const dec = s => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&(amp|lt|gt|quot|nbsp|euro|apos|auml|ouml|uuml|Auml|Ouml|Uuml|szlig);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', euro: '€', apos: "'", auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß' })[n]);
const flat = s => dec(s.replace(/<(?:script|style)[\s\S]*?<\/(?:script|style)>/g, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
export function money(s) {   // "1.149,95" und "689.95"
  s = String(s).trim(); const m = s.match(/^(.*?)(?:[.,](\d{1,2}))?$/); return +(m[1].replace(/\D/g, '') + '.' + (m[2] || 0));
}
const SW6 = 'class="card product-box', SW5 = 'class="product--box box--(?:basic|minimal|image|list)', JTL = 'class="productbox-inner"', ART = 'class="artbox"';
export const SHOPS = {
  metz: { box: 'class="artbox[ "]', url: q => 'https://www.modellbau-metz.com/katalog/search?do=' + q },
  rbc: { seiten: ['&page=',12], box: 'class="product-item"', url: q => 'https://renn-buggy-center-shop.de/search?q=' + q },
  tonisport: { seiten: ['&p=',24], box: SW6, area: 'auto', url: q => 'https://www.tonisport.de/search?search=' + q },
  f3x: { seiten: ['&p=',60], box: SW5, area: 'flug', url: q => 'https://www.f3x.de/search?sSearch=' + q.replace(/^servo$/i, 'servos') },
  rctech: { box: JTL, area: 'auto', url: q => 'https://www.rctech.de/?qs=' + q },
  kleinkram: { seiten: ['&p=',60], box: SW5, area: 'auto', url: q => 'https://www.rc-kleinkram.de/search?sSearch=' + q },
  berlinski: { seiten: ['&page=',12], box: ART, url: q => 'https://www.modellbau-berlinski.de/katalog/search?do=' + q },
  dedition: { seiten: ['&p=',24], box: SW6, avail: /Verfügbar in/i, url: q => 'https://www.d-edition.de/search?search=' + q },
  lindinger: { seiten: ['&p=',36], box: SW6, url: q => 'https://www.lindinger.at/de/search?search=' + q },
  voltmaster: { seiten: ['&seite=',20], box: JTL, url: q => 'https://www.voltmaster.de/?qs=' + q },
  hoellein: { json: 1, area: 'flug', url: q => 'https://hoelleinshop.com/search/suggest.json?resources%5Btype%5D=product&resources%5Blimit%5D=10&q=' + q }
};
export function parse(html, shop, base) {
  if (shop.json) return JSON.parse(html).resources.results.products.map(p => ({ id: String(p.id), title: p.title, price: +p.price, img: p.image || undefined, url: new URL(p.url.split('?')[0], base).href, stock: !!p.available, desc: p.vendor || '' }));
  const seen = new Set();
  return html.replace(/\s+/g, ' ').split(new RegExp(shop.box)).slice(1).map(b => {
    b = b.slice(0, 160000);
    const first = r => (b.match(r) || [])[1], a = first(/<a[^>]*?href="([^"#]+)"/), t = first(/class="product-item-title"[^>]*>(.*?)<\/h2>/) || first(/class="product--title"[^>]*>(.*?)<\/a>/) || first(/class="product-name[ "][^>]*>(.*?)<\/a>/) || first(/class="productbox-title"[^>]*>(.*?)<\/a>/) || first(/class="product_link"[^>]*>(.*?)<\/a>/) || first(/<h5[^>]*>(.*?)<\/h5>/);
    if (!a || !t) return null; const title = flat(t); if (!title) return null;
    const c = b.replace(/<span class="list-price-price">.*?<\/span>/g, '').replace(/<h3 class="product-item-price-old">.*?<\/h3>/g, '').replace(/<span class="uvp">.*?<\/span>/g, '').replace(/<span class="price--(?:discount|pseudo).*?<\/span>/g, '');
    const at = c.search(/class="[^"]*(?:product-price(?![-\w])|product--price(?![-\w])|productbox-price|gm_price|product-item-price-new)[^"]*"/), p = at < 0 ? null : dec(c.slice(at, at + 900).replace(/<[^>]*>/g, ' ')).match(/(\d[\d.,]*)\s*(?:€|EUR)/);
    const img = (b.match(/<img[^>]*?(?:data-src|src)="([^"]+)"/) || b.match(/srcset="\s*([^", ]+)/) || [])[1], u = new URL(dec(a), base); u.search = ''; if (seen.has(u.href)) return null; seen.add(u.href);
    const x = flat(b).slice(0, 900) + ' ' + (first(/alt="((?:Auf Lager|ausreichend|nicht|derzeit|ausverkauft)[^"]*)"/i) || '');
    return { id: u.pathname, url: u.href, title: title.slice(0, 180), price: p ? money(p[1].replace(/[.,]$/, '')) : null, img: img && !/^data:/.test(img) ? new URL(dec(img), base).href : undefined, desc: x.slice(0, 300),
      stock: shop.avail ? shop.avail.test(flat(b)) : /nicht (?:auf lager|verfügbar|lieferbar|vorrätig)|ausverkauft|vergriffen/i.test(x) ? false : /auf lager|sofort (?:versand|liefer|verfügbar)|lagernd|ausreichend verfügbar/i.test(x) ? true : null };
  }).filter(Boolean).slice(0, 60);
}
