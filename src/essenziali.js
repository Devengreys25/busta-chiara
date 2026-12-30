// I dati che contano: quelli da cui partono tutti i conti del sito. Se la busta non li dice, si chiedono.
import { CONTRATTI } from './contratti.js';
import { ralDaBusta } from './stipendio.js';
import { MESI } from './voci.js';

const c2 = n => Math.round(n * 100) / 100, soldi = n => `${n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })} €`, giorni = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('it-IT', { maximumFractionDigits: 1 });
const trattenuta = (s, id) => s.voci.find(v => v.id === id && v.tratt > 0)?.tratt;
// Nessuna riga di IRPEF e somme che tornano senza righe misteriose: quel mese le tasse sono davvero zero.
const senzaTasse = s => s.voci.length > 0 && s.voci.every(v => v.id || !v.tratt) && s.campi.totTratt >= 0 && Math.abs(s.voci.reduce((t, v) => t + v.tratt, 0) - s.campi.totTratt) <= 0.05;
const fissa = s => { if (s.mensile > 0) return { v: s.mensile }; const r = ralDaBusta(s); return r && r.modo !== 'lordo' ? { v: r.mese, circa: true } : null; };
const numero = n => (Number.isFinite(n) ? { v: n } : null);

const DATI = [
  { id: 'mese', nome: 'Il mese', serve: 'Le regole cambiano ogni anno: senza il mese non posso controllare le tasse.', dove: 'In alto, vicino a «periodo di paga».', leggi: s => (s.mese && s.anno ? { testo: `${MESI[s.mese - 1]} ${s.anno}` } : null) },
  { id: 'netto', nome: 'Il netto', serve: 'Sono i soldi che arrivano sul conto.', dove: 'In fondo, di solito nel riquadro più grande.', leggi: s => numero(s.campi.netto) },
  { id: 'lordo', nome: 'Il lordo del mese', serve: 'È quello che hai guadagnato prima di contributi e tasse.', dove: 'In fondo, alla voce «totale competenze».', leggi: s => numero(s.campi.totComp) },
  { id: 'contributi', nome: 'I contributi', serve: 'Sono i soldi per la pensione. Con questi controllo la percentuale.', dove: 'Fra le trattenute, alla riga INPS, IVS o contributi.', leggi: s => numero(trattenuta(s, 'ivs')) },
  { id: 'tasse', nome: 'Le tasse', serve: 'È l\'IRPEF che hai pagato davvero, già tolti gli sconti.', dove: 'Fra le trattenute, alla riga IRPEF, o nella casella «imposta netta».', leggi: s => numero(s.campi.irpefNetta ?? trattenuta(s, 'irpef') ?? (senzaTasse(s) ? 0 : undefined)) },
  { id: 'contratto', nome: 'Il contratto', serve: 'Decide paga minima, ferie, scatti e straordinari.', dove: 'In alto: un codice come H011, o un nome dopo «CCNL».', leggi: s => (CONTRATTI[s.ccnl] ? { testo: CONTRATTI[s.ccnl].nome.replace(/ \(.*\)$/, ''), conferma: !!s.daNome } : null) },
  { id: 'livello', nome: 'Il livello', serve: 'Con il livello ti dico se la paga rispetta il minimo e quando sale.', dove: 'In alto, vicino al tuo nome o alla qualifica.', leggi: s => (s.livello ? { testo: CONTRATTI[s.ccnl]?.paghe?.etichetta?.(s.livello) || s.livello } : null) },
  { id: 'paga', nome: 'La paga fissa', serve: 'È la paga di un mese intero. Da qui vengono la RAL, il confronto col minimo e il prossimo aumento.', dove: 'In alto, nel riquadro con paga base e contingenza: è il totale.', leggi: fissa },
  { id: 'ferie', nome: 'Le ferie rimaste', serve: 'Ti dico quanti giorni hai da parte.', dove: 'In un riquadro con «maturate, godute, residue».', leggi: s => { const x = s.ratei?.find(r => r.id === 'ferie'); return x ? { testo: s.ore ? `${giorni(x.saldo / 8)} ${giorni(x.saldo / 8) === '1' ? 'giorno' : 'giorni'}` : giorni(x.saldo) } : null; } },
];
// Il livello si chiede solo se per quel contratto abbiamo la scala.
export const datiCheContano = s => DATI.filter(d => d.id !== 'livello' || !CONTRATTI[s.ccnl] || CONTRATTI[s.ccnl].paghe).map(({ leggi, ...d }) => { const x = leggi(s); return { ...d, ho: !!x, testo: x ? x.testo ?? soldi(x.v) : '', valore: x?.v, circa: !!x?.circa, conferma: !!x?.conferma }; });

export function scegliContratto(s, k) { s.ccnl = k || null; s.daNome = false; s.livello = s.livelloPer?.[s.ccnl] ?? null; }
// Un numero scritto dalla persona vale quanto uno letto: entra nello stesso posto, e tutti i conti lo usano.
export function scrivi(s, id, v) {
  const riga = (voce, n) => {
    const x = s.voci.find(y => y.id === voce) || s.voci.find(y => !y.id && Math.abs(y.tratt - n) <= 0.01);
    if (x) Object.assign(x, { id: voce, comp: 0, tratt: n }); else if (n > 0) s.voci.push({ id: voce, comp: 0, tratt: n });
  };
  if (id === 'mese') { s.mese = v.mese; s.anno = v.anno; }
  else if (id === 'contratto') scegliContratto(s, v);
  else if (id === 'livello') s.livello = v || null;
  else if (id === 'netto' || id === 'lordo') { const k = id === 'netto' ? 'netto' : 'totComp'; s.campi[k] = v; s.dedotti = (s.dedotti || []).filter(x => x !== k); }
  else if (id === 'contributi') riga('ivs', v);
  else if (id === 'tasse') { riga('irpef', v); s.campi.irpefNetta = v; }
  else if (id === 'paga') s.mensile = v;
  else if (id === 'ferie') {
    // si tiene tutto in ore: un giorno sono 8 ore, come nel calendario
    if (!s.ore) { for (const r of s.ratei) for (const k of ['maturato', 'goduto', 'residuo', 'saldo']) r[k] = c2(r[k] * (v.eranoOre ? 1 : 8)); s.ore = true; }
    const n = c2(v.ore), x = { id: 'ferie', maturato: 0, goduto: 0, residuo: n, saldo: n, aMano: true }; s.ratei = [x, ...s.ratei.filter(r => r.id !== 'ferie')];
  }
}
