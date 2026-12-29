// Dal lordo alle buste di un anno. È una stima: usa le regole in regole.js e non conosce il Comune della persona.
import { REGOLE } from './regole.js';
import { CONTRATTI } from './contratti.js';

const c2 = n => Math.round(n * 100) / 100;
export const ANNO_REGOLE = 2026;

function irpefAnno(R, imponibile) {
  let giu = 0, tot = 0;
  for (const [su, a] of R.scaglioni) { tot += Math.max(0, Math.min(imponibile, su) - giu) * a; giu = su; }
  return tot;
}
const marginale = (R, imponibile) => R.scaglioni.find(([su]) => imponibile <= su)[1];

// Un anno intero di lavoro, senza altri redditi, familiari a carico o addizionali.
export function anno({ ral, mensilita = 13, apprendista = false }) {
  const R = REGOLE[ANNO_REGOLE], aliq = apprendista ? 0.0584 : 0.0919;
  const contributi = ral * aliq + Math.max(0, ral - R.sogliaAggiuntivoMese * 12) * 0.01;
  const imponibile = ral - contributi, lorda = irpefAnno(R, imponibile), detr = R.detrazioneLavoro(imponibile);
  const sconti = detr + R.ulterioreDetrazione(imponibile), irpef = Math.max(0, lorda - sconti);
  const bonus = imponibile * R.quotaSommaEsente(imponibile) + (imponibile <= 15000 && lorda > detr - 75 ? 1200 : 0);
  const netto = ral - contributi - irpef + bonus;
  // Tredicesima e quattordicesima: tassate all'aliquota più alta che si raggiunge e senza sconti, che stanno già nei dodici mesi.
  const lordoMese = ral / mensilita, extra = Math.min(netto / mensilita, lordoMese * (1 - contributi / ral) * (1 - marginale(R, imponibile)));
  const mese = (netto - extra * (mensilita - 12)) / 12;
  return { ral: c2(ral), lordoMese: c2(lordoMese), contributi: c2(contributi), irpef: c2(irpef), bonus: c2(bonus), netto: c2(netto), mese: c2(mese), extra: mensilita > 12 ? c2(extra) : 0, mensilita };
}

export const tabella = (ccnl, quando) => CONTRATTI[ccnl].paghe.tabelle.filter(t => t.dal <= quando).at(-1);
export const prossima = (ccnl, quando) => CONTRATTI[ccnl].paghe.tabelle.find(t => t.dal > quando) || null;
export const scattiMaturati = (p, anni) => Math.min(p.scatti.massimo, Math.floor(anni / p.scatti.ogniAnni));

// Da livello e anzianità alla busta, e cosa cambia con il prossimo scatto, il livello sopra e l'aumento già firmato.
export function daLivello({ ccnl, livello, anni = 0, extra = 0, orario = 100, apprendista = false, quando }) {
  const p = CONTRATTI[ccnl].paghe, t = tabella(ccnl, quando), dopo = prossima(ccnl, quando);
  const n = scattiMaturati(p, anni), scatto = p.scatti.importo;
  const conto = lordo => anno({ ral: lordo * orario / 100 * p.mensilita, mensilita: p.mensilita, apprendista });
  const base = t.livelli[livello] + n * scatto[livello] + extra, oggi = conto(base);
  const sopra = p.ordine[p.ordine.indexOf(livello) - 1];
  const casi = [];
  if (n < p.scatti.massimo) casi.push({ id: 'scatto', fra: p.scatti.ogniAnni - anni % p.scatti.ogniAnni, numero: n + 1, ...conto(base + scatto[livello]) });
  // Gli scatti già presi restano al vecchio importo, almeno fino allo scatto successivo.
  if (sopra) casi.push({ id: 'livello', livello: sopra, ...conto(t.livelli[sopra] + n * scatto[livello] + extra) });
  if (dopo) casi.push({ id: 'aumento', dal: dopo.dal, ...conto(dopo.livelli[livello] + n * scatto[livello] + extra) });
  return { oggi, casi, scatti: n, minimo: t.livelli[livello], dal: t.dal };
}

// I prossimi anni restando allo stesso livello: aumenti già firmati e scatti. I rinnovi futuri non si possono sapere.
export function futuro({ ccnl, livello, anni = 0, extra = 0, orario = 100, apprendista = false, quando, durata = 120 }) {
  const p = CONTRATTI[ccnl].paghe, [a0, m0] = quando.split('-').map(Number), punti = [];
  for (let k = 0; k <= durata; k++) {
    const m = m0 - 1 + k, data = k ? `${a0 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}-01` : quando;
    const t = tabella(ccnl, data), n = scattiMaturati(p, Math.floor((anni * 12 + k) / 12)), u = punti.at(-1);
    if (u && u.dal === t.dal && u.scatti === n) continue;
    const c = anno({ ral: (t.livelli[livello] + n * p.scatti.importo[livello] + extra) * orario / 100 * p.mensilita, mensilita: p.mensilita, apprendista });
    punti.push({ mese: k, data, dal: t.dal, scatti: n, valore: c.mese, lordo: c.lordoMese, motivi: u ? [u.dal !== t.dal && 'aumento del contratto', u.scatti !== n && `scatto numero ${n}`].filter(Boolean) : [] });
  }
  return punti;
}
