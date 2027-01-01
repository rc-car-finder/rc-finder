import * as m from '../metz.mjs'; let bad = 0; const no = (...a) => { bad++; console.log('!!', ...a); }, D = m.load();
if (!D || Object.keys(D.items).length < 20000) no('Verzeichnis');
for (const [q, r] of [['traxxas slash', 'Slash-Serie'], ['arrma kraton 8s', 'Kraton 8S'], ['tamiya tt-02b', 'TT-02B-Serie'], ['lrp s8 rebel bxe', 'S8-Serie'], ['hpi savage xs', 'Savage XS']]) { const h = m.rubs(q); if (!h.length || h.some(x => x.n.toLowerCase() !== r.toLowerCase())) no(q, h.map(x => x.n)); if (!m.local(q, true).some(i => i.rub === r)) no('keine Teile', q); }
for (const q of ['hobao hyper 7', 'omp m2 v3', 'lipo 3s']) if (m.rubs(q).length) no('Rubrik zu viel', q); if (m.local('kyosho inferno mp9', true).length < 40) no('mp9'); if (m.local('', false).length) no('leer');
console.log(bad ? bad + ' Fehler' : 'Metz ok'); process.exit(bad ? 1 : 0);
