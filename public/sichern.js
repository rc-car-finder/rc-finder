'use strict';
// Eigene Listen zusaetzlich auf dem Rechner sichern; ist der Browser leer, von dort zurueckholen
(async () => {
  const K = ['garage', 'teile', 'favs', 'saved', 'wacht', 'opts', 'gelernt'], roh = k => localStorage.getItem('rc_' + k), hin = $('m-sich'); let alt = '', an = false;
  try { const r = await (await fetch('api/daten')).json(); an = r.an;
    if (an && ['garage', 'teile', 'favs', 'saved'].every(k => roh(k) == null) && ['garage', 'teile', 'favs', 'saved'].some(k => r.daten[k] && Object.keys(r.daten[k]).length) && !sessionStorage.getItem('rc_zurueck')) { sessionStorage.setItem('rc_zurueck', '1'); for (const k of K) if (r.daten[k]) store(k, r.daten[k]); location.reload(); return; }
  } catch { return; }
  if (!an) return; const zeig = ok => { hin.hidden = false; hin.textContent = ok ? 'Deine Modelle und Listen sind auch auf diesem Laptop gesichert. Sie bleiben erhalten, wenn du die Browserdaten löschst.' : 'Die Sicherung auf dem Laptop klappt gerade nicht. Deine Listen liegen nur im Browser.'; };
  const los = async () => { const s = K.map(roh).join('\n'); if (s === alt || !K.slice(0, 5).some(k => roh(k) != null)) return; const o = {}; for (const k of K) o[k] = load(k, null); try { const r = await fetch('api/daten', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) }); if (r.ok) alt = s; zeig(r.ok); } catch { zeig(false); } };
  los(); setInterval(los, 4000); document.addEventListener('visibilitychange', () => { if (document.hidden) los(); });
})();
