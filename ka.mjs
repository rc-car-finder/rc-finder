// Kleinanzeigen: nur Adressen, die deren robots.txt erlaubt (keine Umkreis-, Preis- oder Versandfilter, hoechstens Seite 5). Entfernung und Versand prueft der PC selbst.
import fs from 'fs';
const PLZ = JSON.parse(fs.readFileSync(new URL('./data/plz.json', import.meta.url), 'utf8')), KA = 'https://www.kleinanzeigen.de/s-modellbau/';
const LAND = { BW: ['baden-wuerttemberg', 7970], BY: ['bayern', 5510], BE: ['berlin', 3331], BB: ['brandenburg', 7711], HB: ['bremen', 1], HH: ['hamburg', 9409], HE: ['hessen', 4279], MV: ['mecklenburg-vorpommern', 61], NI: ['niedersachsen', 2428], NW: ['nordrhein-westfalen', 928], RP: ['rheinland-pfalz', 4938], SL: ['saarland', 285], SN: ['sachsen', 3799], ST: ['sachsen-anhalt', 2165], SH: ['schleswig-holstein', 408], TH: ['thueringen', 3548] };
export function km(a, b) {
  const p = PLZ[a], q = PLZ[b]; if (!p || !q) return null; const r = Math.PI / 180, x = Math.sin((q[0] - p[0]) * r / 2), y = Math.sin((q[1] - p[1]) * r / 2);
  return Math.round(12742 * Math.asin(Math.sqrt(x * x + Math.cos(p[0] * r) * Math.cos(q[0] * r) * y * y)));
}
export function lands(plz, um) {   // Bundeslaender im Umkreis, die mit den meisten Orten zuerst
  const Z = {}; let n = 0; for (const k in PLZ) { const d = km(plz, k); if (d != null && d <= um && LAND[PLZ[k][2]]) { Z[PLZ[k][2]] = (Z[PLZ[k][2]] || 0) + 1; n++; } }
  return Object.entries(Z).filter(([, z]) => z / n > .04).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
}
export function jobs(slug, p, near) {
  if (!slug) return []; const J = [];
  if (near) for (const l of lands(p.plz, +p.km)) J.push({ src: 'ka', more: 2, url: `${KA}${LAND[l][0]}/${slug}/k0c249l${LAND[l][1]}` });
  if (!J.length || p.ship) J.push({ src: 'ka', more: J.length ? 2 : 3, url: `${KA}${slug}/k0c249` });
  return J;
}
export function pick(items, p, near) {   // im Umkreis oder mit Versand
  return items.filter(i => { if (near && i.plz) { const d = km(p.plz, i.plz); if (d != null) i.km = d; } const v = i.canShip || i.ship != null; return near ? i.km != null && i.km <= +p.km || p.ship && v : !p.ship || v; });
}
