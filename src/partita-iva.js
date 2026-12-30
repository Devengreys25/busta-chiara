// Quanto bisogna fatturare per stare come da dipendente. Vale per chi fa servizi e versa alla Gestione separata INPS:
// non per artigiani, commercianti e professioni con una cassa propria. Fonti: vault/Regole/Partita-IVA.md.
import { REGOLE, irpefAnno } from './regole.js';
import { ANNO_REGOLE, anno } from './simula.js';

export const PIVA = { limite: ANNO_REGOLE >= 2027 ? 100000 : 85000, limiteIva: 85000, coefficiente: 0.78, inps: 0.2607, pensione: 0.25, massimale: 122295, imposta: 0.15, impostaNuova: 0.05 };
const PENSIONE_DIPENDENTE = 0.33;
const c2 = n => Math.round(n * 100) / 100;

export function detrazioneAutonomo(r) {
  if (r <= 5500) return 1265;
  const piu = r > 11000 && r <= 17000 ? 50 : 0;
  if (r <= 28000) return 500 + 765 * (28000 - r) / 22500 + piu;
  return r <= 50000 ? 500 * (50000 - r) / 22000 : 0;
}

// Un anno a regime: si versano nell'anno i contributi e le tasse di quell'anno.
export function daPartitaIva({ fatturato, spese = 0, nuova = false, ordinario = false, locali = 0 }) {
  const forfettario = !ordinario && fatturato <= PIVA.limite;
  const reddito = forfettario ? fatturato * PIVA.coefficiente : Math.max(0, fatturato - spese), base = Math.min(reddito, PIVA.massimale);
  const inps = base * PIVA.inps, imponibile = reddito - inps;
  const tasse = forfettario ? imponibile * (nuova ? PIVA.impostaNuova : PIVA.imposta)
    : Math.max(0, irpefAnno(REGOLE[ANNO_REGOLE], imponibile) - detrazioneAutonomo(imponibile)) + (imponibile > 0 ? locali : 0);
  return { fatturato: c2(fatturato), regime: forfettario ? 'forfettario' : 'ordinario', inps: c2(inps), tasse: c2(tasse), spese: c2(spese), netto: c2(fatturato - spese - inps - tasse), pensione: c2(base * PIVA.pensione) };
}

// Il TFR di un anno e la sua tassa: aliquota media su dodici volte la quota.
export function quotaTfr(ral) {
  const lorda = ral / 13.5 - ral * 0.005, tassa = irpefAnno(REGOLE[ANNO_REGOLE], lorda * 12) / (lorda * 12);
  return { lorda, tassa, netta: lorda * (1 - tassa) };
}

export function daDipendente({ ral, apprendista = false, locali = 0 }) {
  const o = anno({ ral, apprendista });
  return { ral, netto: c2(o.netto - locali), tfr: c2(quotaTfr(ral).netta), pensione: c2(Math.min(ral, PIVA.massimale) * PENSIONE_DIPENDENTE) };
}

// Quanto resta in più o in meno, contando anche TFR e pensione che da dipendente si accumulano da soli.
export const differenza = (dip, piva) => ({ tasca: c2(piva.netto - dip.netto), tutto: c2(piva.netto - dip.netto - dip.tfr - Math.max(0, dip.pensione - piva.pensione)) });

function minimo(vaBene, opz) {
  const cerca = (giu, su, extra) => {
    if (!vaBene(daPartitaIva({ ...opz, ...extra, fatturato: su }))) return null;
    for (let i = 0; i < 60; i++) { const m = (giu + su) / 2; vaBene(daPartitaIva({ ...opz, ...extra, fatturato: m })) ? su = m : giu = m; }
    return Math.ceil(su);
  };
  return (!opz.ordinario && cerca(0, PIVA.limite, {})) || cerca(0, 5e6, { ordinario: true });
}

export function pareggio({ ral, apprendista, ...opz }) {
  const dip = daDipendente({ ral, apprendista, locali: opz.locali });
  return { dip, tasca: minimo(p => differenza(dip, p).tasca >= 0, opz), conTfr: minimo(p => differenza(dip, p).tasca >= dip.tfr, opz), tutto: minimo(p => differenza(dip, p).tutto >= 0, opz) };
}
