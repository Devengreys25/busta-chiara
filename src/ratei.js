// Ferie e permessi: ogni programma paghe ha la sua tabella. Qui si leggono le forme più comuni.
// Un contatore esce solo se i suoi numeri tornano fra loro. Se no, meglio chiederlo alla persona.
import { norma } from './voci.js';

const COL = [['residuo', /^(?:res(?:idu[oie])?|saldo|rim(?:anenz[ae])?)(?: a ?p| anno prec(?:edente)?| anni prec(?:edenti)?| iniziale)$/], ['maturato', /^(?:maturat[eoi]|matur|mat|spettant[ei]|spett)(?: anno(?: corrente)?| nell anno| a ?c)?$/], ['goduto', /^(?:godut[eoi]|god|fruit[eoi]|usufruit[eoi])(?: anno(?: corrente)?| nell anno| a ?c)?$/], ['saldo', /^(?:saldo|residu[oie]|res|rimanent[ei]|rimanenza|da godere|disponibil[ei])(?: attuale| finale| totale| totali)?$/]];
const TIPO = [['ferie', /^ferie$/], ['exfest', /^(?:permessi )?ex ?fes(?:t|tivita)?$/], ['rol', /^(?:permessi )?(?:r ?o ?l|p ?a ?r)$|^permessi(?: retribuiti)?$/], ['bancaore', /^ban(?:ca)? ?or[ea]?$/]];
const unita = t => norma(t).replace(/ (?:ore|hh?|giorni|gg)$/, ''), quale = (lista, t) => lista.find(([, re]) => re.test(unita(t)))?.[0], tondo = n => Math.round(n * 1000) / 1000;

// `x` ha solo le colonne che ci sono sul foglio; una casella vuota vale zero.
export function contatore(id, x) {
  const { maturato = 0, goduto = 0 } = x; let { residuo, saldo } = x;
  if (residuo === undefined && saldo === undefined) return null;
  saldo ??= tondo(residuo + maturato - goduto); residuo ??= tondo(saldo - maturato + goduto);
  return residuo > -0.02 && Math.abs(residuo + maturato - goduto - saldo) <= 0.02 && (saldo || maturato || residuo) ? { id, maturato, goduto, residuo: Math.max(0, residuo), saldo } : null;
}
export function tabellaRatei(righe, i, eImporto, numero) {
  const r = righe[i], centro = c => (c.x0 + c.x1) / 2, unici = a => new Set(a.map(x => x.id)).size === a.length, sotto = righe.slice(i + 1, i + 9).filter(x => x.pag === r.pag && r.y - x.y < 110);
  if (r.celle.some(c => eImporto(c.t))) return null;
  const vicina = (d, teste) => { const dist = h => Math.min(Math.abs(h.x1 - d.x1), Math.abs(centro(h) - centro(d)), Math.abs(h.x0 - d.x0)), h = [...teste].sort((a, b) => dist(a) - dist(b))[0]; return dist(h) < 30 ? h.id : null; };
  const vuoto = teste => Object.fromEntries(teste.filter(t => ['residuo', 'saldo'].includes(t.id)).map(t => [t.id, undefined]));
  const inOre = (...righe) => righe.some(x => x?.celle.some(c => /(?:^|[^a-z])ore(?:$|[^a-z])/i.test(c.t))), out = [];
  const fine = (ore) => { const buoni = out.filter((x, k) => x && out.findIndex(y => y?.id === x.id) === k); return buoni.length ? { ratei: buoni, ore } : null; };
  // «Maturato Goduto Saldo» in testa, una riga per tipo
  const colonne = r.celle.map(c => ({ ...c, id: quale(COL, c.t) })).filter(c => c.id);
  if (unici(colonne) && ['maturato', 'goduto'].every(k => colonne.some(c => c.id === k)) && colonne.length >= 3) {
    let y = r.y, ore = inOre(r, righe[i - 1]?.pag === r.pag && righe[i - 1].y - r.y < 16 ? righe[i - 1] : null);
    for (const x of sotto) {
      if (y - x.y > 22) break;
      const id = quale(TIPO, x.celle[0].t); if (!id) { if (x.celle.some(c => eImporto(c.t))) break; continue; }
      y = x.y; ore ||= inOre(x); const v = vuoto(colonne); let male = false;
      for (const d of x.celle.filter(c => eImporto(c.t))) { const k = vicina(d, colonne); if (!k || v[k] !== undefined) male = true; else v[k] = numero(d.t); }
      // manca il saldo ma la colonna del residuo c'è, vuota: vale zero
      if (v.saldo === undefined && v.residuo === undefined && colonne.some(c => c.id === 'residuo')) v.residuo = 0;
      if (!male) out.push(contatore(id, v));
    }
    return fine(ore);
  }
  // «Ferie Permessi» in testa, «Maturato Goduto Saldo» di lato
  const tipi = r.celle.map(c => ({ ...c, id: quale(TIPO, c.t) })).filter(c => c.id);
  if (tipi.length && unici(tipi) && r.celle.length - tipi.length <= 1) {
    const v = Object.fromEntries(tipi.map(t => [t.id, {}])); let n = 0, ore = inOre(r, righe[i - 1]?.pag === r.pag && righe[i - 1].y - r.y < 16 ? righe[i - 1] : null), y = r.y;
    for (const x of sotto) { const k = quale(COL, x.celle[0].t); if (!k || y - x.y > 22) break; y = x.y; n++; ore ||= inOre(x); for (const d of x.celle.filter(c => eImporto(c.t))) { const t = vicina(d, tipi); if (t) v[t][k] ??= numero(d.t); } }
    if (n < 3) return null;
    for (const [id, x] of Object.entries(v)) out.push(contatore(id, x));
    return fine(ore);
  }
  // «Ferie maturate | Ferie godute | Ferie residue», i numeri sotto
  const doppie = r.celle.map(c => { const m = unita(c.t).match(/^(ferie|rol|r o l|permessi|ex festivita|ex fest) (.+)$/); return m && { ...c, tipo: quale(TIPO, m[1]), col: quale(COL, m[2]) }; }).filter(x => x?.tipo && x.col).map(x => ({ ...x, id: `${x.tipo} ${x.col}` }));
  const una = sotto[0];
  if (doppie.length >= 3 && unici(doppie) && una && r.y - una.y < 20) {
    const v = {}; for (const d of una.celle.filter(c => eImporto(c.t))) { const k = vicina(d, doppie); if (k) { const [t, col] = k.split(' '); (v[t] ??= {})[col] ??= numero(d.t); } }
    for (const [id, x] of Object.entries(v)) out.push(contatore(id, x));
    return fine(inOre(r));
  }
  return null;
}
