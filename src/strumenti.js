// I conti dei sei strumenti. Regole e fonti in vault/Regole/Strumenti.md. Tutto stimato con le regole dell'anno in regole.js.
import { CONTRATTI } from './contratti.js';
import { quotaTfr } from './partita-iva.js';
import { REGOLE, irpefAnno } from './regole.js';
import { ANNO_REGOLE, anno, sappiamoScatto, scattiMaturati, tabella, vecchia } from './simula.js';

const c2 = n => Math.round(n * 100) / 100, IVS = 0.0919;
const R = (a = ANNO_REGOLE) => REGOLE[a] || REGOLE[ANNO_REGOLE];
const marginale = (imponibile, a) => R(a).scaglioni.find(([su]) => imponibile <= su)[1];

// Mi pagano il giusto? La paga fissa contro il minimo del livello, più gli scatti. Null se per quella data non c'è la tabella.
export function minimo({ ccnl, livello, anni = 0, orario = 100, fissa, quando }) {
  const p = CONTRATTI[ccnl].paghe, t = tabella(ccnl, quando); if (!t?.livelli[livello]) return null;
  const n = scattiMaturati(p, anni), base = c2(t.livelli[livello] * orario / 100), sa = sappiamoScatto(p, livello), scatti = sa ? c2(n * p.scatti.importo[livello] * orario / 100) : 0, atteso = c2(base + scatti);
  const esito = fissa >= atteso - 1 ? 'ok' : fissa >= base - 1 ? 'scatti' : 'sotto';
  return { esito, sa, vecchia: vecchia(p, quando), base, scatti, n, atteso, scarto: c2(fissa - atteso), dal: t.dal };
}

// Il minimo scritto sulla busta stessa: vale per ogni contratto e ogni anno, senza tabelle da tenere aggiornate.
export const sommaScritto = x => x ? c2(x.base + x.contingenza + x.edr + x.ear) : 0;
// Se conosciamo il minimo che viene dopo quella data, si può dire a che cifra deve arrivare.
export const prossimo = (ccnl, livello, quando) => { const t = CONTRATTI[ccnl]?.paghe?.tabelle.find(t => t.dal > quando && t.livelli[livello]); return t ? { dal: t.dal, minimo: t.livelli[livello] } : null; };

// Il conguaglio: le tasse giuste sull'anno intero contro quelle già tolte. I mesi che mancano si stimano uguali alla media.
export function conguaglio({ imponibile, irpef, bonus = 0, familiari = 0, mesi, mancano = 0, extra = 0, giorni = 365, normale = null, regole }) {
  // `normale`: un mese senza mensilità in più né premi. Se lo sappiamo, i mesi che mancano si stimano così e non con la media
  if (normale && mancano) { const r = conguaglio({ imponibile: imponibile + normale.imponibile * mancano, irpef: irpef + normale.irpef * mancano, bonus: bonus * (mesi + mancano) / mesi, familiari: familiari * (mesi + mancano) / mesi, mesi: mesi + mancano, giorni, regole }); if (!extra) return r; const n = normale.imponibile * extra; return conguaglio({ imponibile: imponibile + normale.imponibile * mancano + n, irpef: irpef + normale.irpef * mancano + n * marginale(normale.imponibile * 12, regole), bonus: bonus * (mesi + mancano) / mesi, familiari: familiari * (mesi + mancano) / mesi, mesi: 12, giorni, regole }); }
  const media = imponibile / mesi, k = (mesi + mancano) / mesi, quota = giorni / 365;
  const tot = imponibile * k + media * extra;
  const tolte = irpef * k + media * extra * marginale(media * 12, regole), avuto = bonus * k;
  const lorda = irpefAnno(R(regole), tot), detr = R(regole).detrazioneLavoro(tot) * quota;
  const dovute = Math.max(0, lorda - detr - R(regole).aumentoDetrazione(tot) - R(regole).ulterioreDetrazione(tot) * quota - familiari * k);
  const spetta = tot * R(regole).quotaSommaEsente(tot) + (tot <= 15000 && lorda > detr - 75 * quota ? 1200 * quota : 0);
  return { imponibile: c2(tot), tolte: c2(tolte), dovute: c2(dovute), bonusAvuto: c2(avuto), bonusSpetta: c2(spetta), saldo: c2(tolte - dovute + spetta - avuto) };
}

// Il preavviso del Commercio si conta in giorni di calendario e parte solo dal 1° o dal 16 del mese.
export const giorniPreavviso = (ccnl, livello, anni) => CONTRATTI[ccnl]?.paghe?.preavviso?.[livello]?.[anni <= 5 ? 0 : anni <= 10 ? 1 : 2] ?? null;
export function finePreavviso(data, giorni, mezziMesi) {
  const [a, m, g] = data.split('-').map(Number);
  const da = !mezziMesi ? new Date(Date.UTC(a, m - 1, g + 1)) : g < 16 ? new Date(Date.UTC(a, m - 1, 16)) : new Date(Date.UTC(a, m, 1));
  const iso = d => d.toISOString().slice(0, 10);
  return { da: iso(da), a: iso(new Date(da.getTime() + (giorni - 1) * 864e5)) };
}
// Mesi maturati di tredicesima (da gennaio) e quattordicesima (da luglio): un mese conta se ne hai fatti almeno 15 giorni.
export function mesiMaturati(fine, anni) {
  const [, m, g] = fine.split('-').map(Number), ultimo = g >= 15 ? 1 : 0, tetto = Math.floor(anni * 12 + 0.5);
  return { m13: Math.min(tetto, m - 1 + ultimo), m14: Math.min(tetto, (m + 5) % 12 + ultimo) };
}
export function uscita({ ral, mensilita, divisore, ferieOre = 0, mesi13 = 0, mesi14 = 0, anni = 0, tfrQui = true, saltati = 0 }) {
  const mese = ral / mensilita, ferie = mese / divisore * ferieOre, t13 = mensilita > 12 ? mese * mesi13 / 12 : 0, t14 = mensilita > 13 ? mese * mesi14 / 12 : 0;
  const preavviso = ral / 12 / 30 * saltati, lordo = ferie + t13 + t14 - preavviso;
  const netto = lordo * (1 - IVS) * (1 - marginale(ral * (1 - IVS))), t = quotaTfr(ral);
  return { ferie: c2(ferie), t13: c2(t13), t14: c2(t14), preavviso: c2(preavviso), netto: c2(netto), tfr: tfrQui ? c2(t.netta * anni) : 0, totale: c2(netto + (tfrQui ? t.netta * anni : 0)) };
}
// Importi INPS del 2026: quelli del 2027 escono a gennaio o febbraio.
export const NASPI = { anno: 2026, soglia: 1456.72, massimo: 1584.70 };
export function naspi(ral, settimane) {
  const m = ral / 12;
  return { importo: c2(Math.min(NASPI.massimo, 0.75 * Math.min(m, NASPI.soglia) + 0.25 * Math.max(0, m - NASPI.soglia))), mesi: settimane >= 13 ? Math.min(24, settimane / 2 / 4.33) : 0 };
}

// Un'offerta vale quello che resta, diviso per il tempo che ti prende, strada compresa.
export function offerta({ ral, ore, ferie, buono = 0, sede = 5, minuti = 0, viaggio = 0, benefit = 0 }) {
  const netto = anno({ ral }).netto, giorni = 250 - ferie, inSede = giorni * sede / 5, buoni = buono * inSede;
  const tempo = giorni * ore / 5 + inSede * minuti * 2 / 60, valore = netto + buoni + benefit - viaggio * 12;
  return { netto, buoni: c2(buoni), viaggio: c2(viaggio * 12), benefit, valore: c2(valore), tempo: Math.round(tempo), strada: Math.round(inSede * minuti * 2 / 60), allOra: c2(valore / tempo) };
}

// Un'ora in più. Di notte e nei festivi la sola maggiorazione può essere tassata al 15%, fino a 1.500 € l'anno.
export function oraExtra({ ral, mensilita, divisore, fattore = 1, percento, ore, agevolata = false }) {
  const ora = ral / mensilita / divisore * fattore, base = ora * ore, piu = base * percento / 100, a15 = agevolata ? Math.min(1500, piu) : 0;
  const netto = anno({ ral: ral + base + piu - a15 }).netto - anno({ ral }).netto + a15 * (1 - IVS) * 0.85;
  return { ora: c2(ora), lordo: c2(base + piu), netto: c2(netto), su100: netto / (base + piu) * 100 };
}

// Il TFR maturato da adesso: in azienda o nel fondo pensione.
export function dueTfr({ ral, anni, inflazione = 2, rendimento, azienda = 0 }) {
  const q = quotaTfr(ral), rival = 0.015 + 0.75 * inflazione / 100, resa = rendimento / 100, dato = ral * azienda / 100;
  let A = 0, F = 0;
  for (let i = 0; i < anni; i++) { A = A * (1 + rival * 0.83) + q.lorda; F = F * (1 + resa * (resa > 0 ? 0.8 : 1)) + q.lorda + dato; }
  const tassaFondo = Math.max(0.09, 0.15 - 0.003 * Math.max(0, anni - 15));
  return { quota: c2(q.lorda), rival: rival * 100, tassaAzienda: q.tassa, tassaFondo, dato: c2(dato * anni), azienda: c2(A - q.lorda * anni * q.tassa), fondo: c2(F - (q.lorda + dato) * anni * tassaFondo) };
}
