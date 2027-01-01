// Abruf mit genau einem zweiten Versuch, und zwar nur wenn die Verbindung abreisst ("fetch failed").
// Antwortet der Shop mit einem Fehler oder dauert es zu lange, wird nicht nachgehakt.
export async function hol(u, ms = 20000, warte = 500, mehr = {}) {
  const los = () => fetch(u, { ...mehr, signal: AbortSignal.timeout(ms) });
  try { return await los(); } catch (x) { if (!(x instanceof TypeError) || !x.cause) throw x; await new Promise(r => setTimeout(r, warte)); return los(); }
}
