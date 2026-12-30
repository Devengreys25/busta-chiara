// «Crea la pizza»: da quello che ti hanno detto al colloquio a una busta possibile. Solo conti; la pagina sta in pagina-crea.js.
// Usa gli stessi minimi e le stesse tasse del simulatore: è una stima, e senza dato non inventa un livello.
import { CONTRATTI } from './contratti.js';
import { ralDalNetto } from './facile.js';
import { REGOLE, annoRegole } from './regole.js';
import { anno, tabella } from './simula.js';

const c2 = n => Math.round(n * 100) / 100;
export const GIORNI_PASTO = 20;
// Chi riceve un'offerta comincia di solito il mese dopo: a dicembre valgono già le regole dell'anno nuovo.
export const annoOfferta = (oggi = new Date()) => annoRegole(new Date(oggi.getFullYear(), oggi.getMonth() + 1, 1));

// modo: 'minimo' (so solo il livello), 'ral' (lordo all'anno), 'netto' (netto al mese). Null se manca qualcosa per fare il conto.
export function offerta({ ccnl = '', livello = '', modo = 'ral', cifra = 0, orario = 100, tipo = 'fisso', giovane = false, regole = annoOfferta(), quando }) {
  const p = CONTRATTI[ccnl]?.paghe, minimi = p ? tabella(ccnl, quando)?.livelli : null, mensilita = p?.mensilita || 13, apprendista = tipo === 'apprendista', k = orario / 100;
  const minimoDi = l => c2((minimi?.[l] || 0) * k);
  const sconto = giovane && tipo === 'fisso' && !!REGOLE[regole].under30, opz = { giovane: sconto, regole };
  let lordo;
  if (modo === 'minimo') { if (!minimi?.[livello]) return null; lordo = minimoDi(livello); }
  else if (modo === 'ral') { if (!(cifra >= 1000 && cifra <= 500000)) return null; lordo = cifra / mensilita; }
  else { if (!(cifra >= 100 && cifra <= 20000)) return null; lordo = ralDalNetto(cifra, mensilita, apprendista, opz) / mensilita; }
  lordo = c2(lordo);
  // il livello più alto che questa paga può coprire: è un'ipotesi, perché può essere anche uno più basso con un superminimo
  const forse = !livello && minimi && !apprendista ? p.ordine.filter(l => minimoDi(l) <= lordo + 1).sort((a, b) => minimi[b] - minimi[a])[0] || null : null;
  const minimo = livello ? minimoDi(livello) : 0, piuBasso = minimi ? Math.min(...p.ordine.map(minimoDi)) : 0;
  const sotto = !apprendista && (livello ? lordo < minimo - 1 : piuBasso > 0 && lordo < piuBasso - 1);
  const conto = { ral: modo === 'ral' ? cifra : lordo * mensilita, mensilita, apprendista, regole }, o = anno({ ...conto, giovane: sconto });
  return { lordo, mensilita, minimo, extra: minimo && !sotto ? c2(Math.max(0, lordo - minimo)) : 0, forse, sotto, piuBasso, apprendista, regole, sconto: sconto ? c2(o.mese - anno(conto).mese) : 0, o };
}

// La busta di un mese normale, nella stessa forma di una letta da un PDF: così tutte le pagine la sanno mostrare.
export function bustaDaOfferta(dati, pasti = 0) {
  const r = offerta(dati); if (!r) return null;
  const { lordo, o } = r, ctr = c2(o.contributi / o.mensilita), bonus = c2(o.bonus / 12), netto = Math.min(o.mese, c2(lordo - ctr + bonus)), irpef = c2(Math.max(0, lordo - ctr + bonus - netto));
  // due aiuti diversi: la somma esente e, sotto i 15.000 €, il trattamento integrativo
  const imponibile = o.ral - o.contributi, parte = c2(imponibile * REGOLE[r.regole].quotaSommaEsente(imponibile) / 12), esente = bonus - parte > 0.02 ? parte : bonus, integrativo = c2(bonus - esente);
  const diviso = r.minimo > 0 && !r.sotto, base = diviso ? c2(lordo - r.extra) : lordo, comp = c2(lordo + bonus), tratt = c2(ctr + irpef);
  const scritto = diviso ? { base, contingenza: 0, edr: 0, ear: 0, superAss: 0, superNo: 0, super: r.extra, integrazioni: 0, scatti: 0 } : null;
  const s = { mese: null, anno: r.regole, ccnl: dati.ccnl || null, daNome: false, livelloPer: {}, agenzia: false, livello: dati.livello || null, qualifica: r.apprendista ? 'apprendista' : null, finora: null, mensile: lordo, giornaliera: null, oraria: null, scritto, aParte: null, ratei: [], ore: false, dedotti: [], coperti: null,
    voci: [{ id: 'paga', comp: base, tratt: 0 }, r.extra > 0 && { id: 'superminimo', comp: r.extra, tratt: 0 }, esente > 0 && { id: 'sommaesente', comp: esente, tratt: 0 }, integrativo > 0 && { id: 'trattint', comp: integrativo, tratt: 0 }, { id: 'ivs', comp: 0, tratt: ctr, base: lordo }, irpef > 0 && { id: 'irpef', comp: 0, tratt: irpef }].filter(Boolean),
    fuori: pasti > 0 ? [{ id: 'mensa', comp: c2(pasti * GIORNI_PASTO), tratt: 0, giorni: GIORNI_PASTO, base: pasti }] : [],
    campi: { totComp: comp, totTratt: tratt, netto: c2(comp - tratt), impPrev: lordo, impFisc: c2(lordo - ctr), irpefNetta: irpef } };
  return { ...r, s };
}
const PROMESSE = { casa: 'l\'accordo per lavorare da casa, con quanti giorni', premio: 'il premio, con come si calcola e quando arriva', sanita: 'il fondo sanitario e chi lo paga', pensione: 'il fondo pensione e la quota che mette l\'azienda' };
export function letteraOfferta({ ccnl, livello, tipo, pasti = 0, promesse = [] }) {
  const cose = [ccnl ? null : 'quale contratto collettivo applicate, con il codice CNEL', livello ? 'il livello di inquadramento e le mansioni' : 'il livello con cui mi assumereste', 'la retribuzione lorda e il numero di mensilità', tipo === 'termine' ? 'le date di inizio e fine' : null, pasti > 0 ? `i buoni pasto da ${pasti.toLocaleString('it-IT', { minimumFractionDigits: pasti % 1 ? 2 : 0 })} € al giorno` : null, ...promesse.map(id => PROMESSE[id])].filter(Boolean);
  return `Buongiorno, grazie per la proposta: mi interessa. Per valutarla bene, potreste scrivermi ${cose.slice(0, -1).join('; ')}; e ${cose.at(-1)}? Grazie.`;
}
