// Dal lordo alle buste di un anno. È una stima: usa le regole in regole.js e non conosce il Comune della persona.
import { REGOLE, annoRegole, irpefAnno } from './regole.js';
import { CONTRATTI } from './contratti.js';

const c2 = n => Math.round(n * 100) / 100;
export const ANNO_REGOLE = annoRegole();

const marginale = (R, imponibile) => R.scaglioni.find(([su]) => imponibile <= su)[1];

// Un anno intero di lavoro, senza altri redditi, familiari a carico o addizionali.
export function anno({ ral, mensilita = 13, apprendista = false, regole = ANNO_REGOLE }) {
  const R = REGOLE[regole], aliq = apprendista ? 0.0584 : 0.0919;
  const contributi = ral * aliq + Math.max(0, ral - R.sogliaAggiuntivoMese * 12) * 0.01;
  const imponibile = ral - contributi, lorda = irpefAnno(R, imponibile), detr = R.detrazioneLavoro(imponibile) + R.aumentoDetrazione(imponibile);
  const sconti = detr + R.ulterioreDetrazione(imponibile), irpef = Math.max(0, lorda - sconti);
  const bonus = imponibile * R.quotaSommaEsente(imponibile) + (imponibile <= 15000 && lorda > detr - 75 ? 1200 : 0);
  const netto = ral - contributi - irpef + bonus;
  // Tredicesima e quattordicesima: tassate all'aliquota più alta che si raggiunge e senza sconti, che stanno già nei dodici mesi.
  const lordoMese = ral / mensilita, pulito = lordoMese * (1 - contributi / ral), prima = Math.min(netto / mensilita, pulito * (1 - marginale(R, imponibile)));
  // Un mese non può superare la paga senza tasse più i bonus: quello che avanza finisce nelle mensilità in più, come fa il conguaglio.
  const mese = Math.min((netto - prima * (mensilita - 12)) / 12, pulito + bonus / 12), extra = mensilita > 12 ? (netto - mese * 12) / (mensilita - 12) : 0;
  return { ral: c2(ral), lordoMese: c2(lordoMese), contributi: c2(contributi), irpef: c2(irpef), bonus: c2(bonus), netto: c2(netto), mese: c2(mese), extra: mensilita > 12 ? c2(extra) : 0, mensilita };
}

// Il TFR di un anno e la sua tassa: aliquota media su dodici volte la quota.
export function quotaTfr(ral) {
  const lorda = ral / 13.5 - ral * 0.005, tassa = irpefAnno(REGOLE[ANNO_REGOLE], lorda * 12) / (lorda * 12);
  return { lorda, tassa, netta: lorda * (1 - tassa) };
}

export const tabella = (ccnl, quando) => CONTRATTI[ccnl].paghe.tabelle.filter(t => t.dal <= quando).at(-1);
export const prossima = (ccnl, quando) => CONTRATTI[ccnl].paghe.tabelle.find(t => t.dal > quando) || null;
// L'importo dello scatto può non esserci: allora non si conta, e chi mostra il risultato lo dice.
export const sappiamoScatto = (p, l) => p.scatti.importo[l] > 0;
export const scattiMaturati = (p, anni) => Math.min(p.scatti.massimo, Math.floor(anni / p.scatti.ogniAnni));
export const vecchia = (p, quando) => !!p.incerto && quando >= p.incerto;

// Da livello e anzianità alla busta, e cosa cambia con il prossimo scatto, il livello sopra e l'aumento già firmato.
export function daLivello({ ccnl, livello, anni = 0, extra = 0, orario = 100, apprendista = false, quando }) {
  const p = CONTRATTI[ccnl].paghe, t = tabella(ccnl, quando), dopo = prossima(ccnl, quando);
  const sa = sappiamoScatto(p, livello), n = sa ? scattiMaturati(p, anni) : 0, scatto = { [livello]: p.scatti.importo[livello] || 0 };
  const conto = lordo => anno({ ral: lordo * orario / 100 * p.mensilita, mensilita: p.mensilita, apprendista });
  const base = t.livelli[livello] + n * scatto[livello] + extra, oggi = conto(base);
  // Il livello sopra è il primo che paga di più, ma solo se la scala è la stessa: dopo un salto all'ingiù comincia un altro elenco.
  let j = p.ordine.indexOf(livello) - 1; while (j >= 0 && t.livelli[p.ordine[j]] === t.livelli[livello]) j--;
  const sopra = t.livelli[p.ordine[j]] > t.livelli[livello] ? p.ordine[j] : undefined;
  const casi = [];
  if (sa && n < p.scatti.massimo) casi.push({ id: 'scatto', fra: p.scatti.ogniAnni - anni % p.scatti.ogniAnni, numero: n + 1, ...conto(base + scatto[livello]) });
  // Gli scatti già presi restano al vecchio importo, almeno fino allo scatto successivo.
  if (sopra) casi.push({ id: 'livello', livello: sopra, ...conto(t.livelli[sopra] + n * scatto[livello] + extra) });
  if (dopo) casi.push({ id: 'aumento', dal: dopo.dal, ...conto(dopo.livelli[livello] + n * scatto[livello] + extra) });
  return { oggi, casi, scatti: n, sa, minimo: t.livelli[livello], dal: t.dal };
}

// I prossimi anni restando allo stesso livello: aumenti già firmati e scatti. I rinnovi futuri non si possono sapere.
export function futuro({ ccnl, livello, anni = 0, extra = 0, orario = 100, apprendista = false, quando, durata = 120 }) {
  const p = CONTRATTI[ccnl].paghe, [a0, m0] = quando.split('-').map(Number), punti = [];
  for (let k = 0; k <= durata; k++) {
    const m = m0 - 1 + k, data = k ? `${a0 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}-01` : quando;
    const t = tabella(ccnl, data), n = sappiamoScatto(p, livello) ? scattiMaturati(p, Math.floor((anni * 12 + k) / 12)) : 0, u = punti.at(-1);
    if (u && u.dal === t.dal && u.scatti === n) continue;
    const c = anno({ ral: (t.livelli[livello] + n * (p.scatti.importo[livello] || 0) + extra) * orario / 100 * p.mensilita, mensilita: p.mensilita, apprendista });
    punti.push({ mese: k, data, dal: t.dal, scatti: n, valore: c.mese, lordo: c.lordoMese, motivi: u ? [u.dal !== t.dal && 'aumento del contratto', u.scatti !== n && `scatto numero ${n}`].filter(Boolean) : [] });
  }
  return punti;
}
