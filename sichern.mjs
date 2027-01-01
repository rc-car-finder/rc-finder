// Sicherung der eigenen Listen auf diesem Rechner (nur lokal). Auf dem Testserver aus, ausser RC_DATEN nennt eine Datei.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const F = process.env.RC_DATEN || (process.env.RC_PORT ? '' : path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'nutzer', 'daten.json')), KEYS = ['garage', 'teile', 'favs', 'saved', 'wacht', 'opts', 'gelernt'], MAX = 8e6;
const lese = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
export const an = !!F;
export const holen = () => F && (lese(F) || lese(F + '.gestern')) || {};
export function sichern(o) {
  if (!F || !o || typeof o !== 'object') return false; const d = {}; for (const k of KEYS) if (o[k] && typeof o[k] === 'object') d[k] = o[k]; if (!Object.keys(d).length) return false;
  fs.mkdirSync(path.dirname(F), { recursive: true }); try { if (new Date(fs.statSync(F).mtime).toDateString() !== new Date().toDateString()) fs.copyFileSync(F, F + '.gestern'); } catch { }   // letzter Stand des Vortags bleibt liegen
  d.t = Date.now(); fs.writeFileSync(F + '.neu', JSON.stringify(d)); fs.renameSync(F + '.neu', F); return true;
}
export const lies = rq => new Promise((ok, no) => { let n = 0; const B = []; rq.on('data', b => { if ((n += b.length) > MAX) { no(Error('zu gross')); rq.destroy(); } else B.push(b); }); rq.on('end', () => { try { ok(JSON.parse(Buffer.concat(B).toString('utf8'))); } catch (x) { no(x); } }); rq.on('error', no); });
