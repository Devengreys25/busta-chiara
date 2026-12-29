// Dalla busta alla RAL, e dalla RAL ai prossimi anni. Tutto stimato: come, sta in vault/Come-funziona/La-mia-RAL.md.
import { CONTRATTI } from './contratti.js';
import { anno, sappiamoScatto, scattiMaturati } from './simula.js';

const c2 = n => Math.round(n * 100) / 100;
const FISSE = ['paga', 'contingenza', 'edr', 'superminimo', 'scatti'], DENTRO = ['ferie', 'permessi', 'smart'];

// Tre strade, dalla più solida alla più larga. Null se nella busta non c'è niente da cui partire.
export function ralDaBusta(s) {
  if (!s) return null;
  const p = CONTRATTI[s.ccnl]?.paghe, mensilita = p?.mensilita || 13, oraria = s.ore && s.voci.find(v => v.id === 'paga' && v.ore > 0 && v.base > 0 && v.base < 60);
  const somma = ids => s.voci.filter(v => ids.includes(v.id)).reduce((t, v) => t + v.comp, 0);
  let mese, modo;
  if (s.mensile > 0) { mese = s.mensile; modo = 'mese'; }
  else if (oraria) { mese = oraria.base * (p?.ore || 40) * 52 / 12; modo = 'ore'; }
  // ferie e permessi stanno già nella paga intera quando il cedolino li toglie e li rimette
  else if (somma(['paga']) > 0) { mese = somma(FISSE) + (s.voci.some(v => v.id === 'assenzepagate') ? 0 : somma(DENTRO)); modo = 'mese'; }
  else if (s.campi.impPrev > 0 || s.campi.totComp > 0) { mese = s.campi.impPrev || s.campi.totComp; modo = 'lordo'; }
  if (!(mese >= 80)) return null;
  return { ral: c2(mese * mensilita), mese: c2(mese), mensilita, modo, certe: !!p };
}

const mesiDopo = (data, k) => { const [a, m] = data.split('-').map(Number), x = m - 1 + k; return `${a + Math.floor(x / 12)}-${String(x % 12 + 1).padStart(2, '0')}-01`; };
const inVigore = (p, data, l) => p.tabelle.filter(t => t.dal <= data && t.livelli[l]).at(-1);

// Fra `mesi` mesi: alla paga di adesso si aggiunge solo quello che cambia. Così un superminimo resta com'è.
export function fraQuanto({ ral, ccnl, livello, nuovo = livello, anni = 0, mesi, quando, apprendista = false }) {
  const p = CONTRATTI[ccnl].paghe, prima = inVigore(p, quando, livello) || p.tabelle.find(t => t.livelli[livello]), data = mesiDopo(quando, mesi);
  const dopo = inVigore(p, data, nuovo) || prima, sa = sappiamoScatto(p, livello), n0 = sa ? scattiMaturati(p, anni) : 0, n = sa ? scattiMaturati(p, Math.floor(anni + mesi / 12)) : 0;
  const lordo = dopo.livelli[nuovo] - prima.livelli[livello] + (n - n0) * (p.scatti.importo[livello] || 0);
  const oggi = anno({ ral, mensilita: p.mensilita, apprendista }), poi = anno({ ral: ral + lordo * p.mensilita, mensilita: p.mensilita, apprendista });
  return { data, ral: poi.ral, mese: poi.mese, oggi: oggi.mese, piu: c2(poi.mese - oggi.mese), lordo: c2(lordo), scatti: n - n0, sa, aumenti: p.tabelle.filter(t => t.dal > prima.dal && t.dal <= dopo.dal).length, livello: nuovo !== livello };
}
