// Liest die Rubrik "RC & Robotics" von Printables -> data/druck/teile.json (nur Angaben und Links, keine Druckdateien)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { ask, pack } from '../druck.mjs';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'druck', 'teile.json'), items = {}; let c = null, n = 0, leer = 0;
for (;;) {
  const j = await ask(`{ morePrints(limit:36, categoryId:64, ordering:"-first_publish", cursor:${JSON.stringify(c)}){ cursor items{ FIELDS } } }`, 300), p = j.morePrints; let neu = 0;
  for (const i of p.items) if (!i.nsfw && !items[i.id]) { items[i.id] = pack(i); neu++; }
  if (++n % 20 === 0) { console.log(n, Object.keys(items).length); fs.writeFileSync(OUT + '.teil', JSON.stringify({ t: Date.now(), items })); } if (!p.items.length || !p.cursor || p.cursor === c || !neu && ++leer > 2) break; c = p.cursor; await new Promise(r => setTimeout(r, 3000));
}
const k = Object.keys(items).length, old = fs.existsSync(OUT) ? Object.keys(JSON.parse(fs.readFileSync(OUT)).items).length : 0; if (k < old * .8) { console.log('zu wenig', k, old); process.exit(1); }
fs.writeFileSync(OUT, JSON.stringify({ t: Date.now(), items })); console.log('fertig', n, 'Seiten', k, 'Teile', fs.statSync(OUT).size);
