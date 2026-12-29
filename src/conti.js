// I conti dietro alle cifre del cedolino, passo per passo, con i numeri letti. Le regole sono quelle di regole.js.
import { REGOLE } from './regole.js';
import { PER_ID } from './voci.js';

const c2 = n => Math.round(n * 100) / 100;
export const cifra = (n, d = 2) => n.toLocaleString('it-IT', { minimumFractionDigits: Math.min(2, d), maximumFractionDigits: d, useGrouping: 'always' });
const perc = n => n.toLocaleString('it-IT', { maximumFractionDigits: 2 }) + '%';

// Una riga: ore per paga oraria, oppure imponibile per aliquota. Solo se il conto torna davvero.
export function contoVoce(v) {
  const n = v.comp || v.tratt;
  if (v.ore > 0 && v.base > 0 && Math.abs(v.ore * v.base - n) <= 0.02 + n * 0.0005) return `${cifra(v.ore)} ore × ${cifra(v.base, 5)} € = ${cifra(n)} €`;
  if (v.giorni > 0 && v.base > 0 && Math.abs(v.giorni * v.base - n) <= 0.02 + n * 0.0005) return `${cifra(v.giorni)} giorni × ${cifra(v.base, 5)} € = ${cifra(n)} €`;
  if (v.aliq > 0 && v.base > 0 && Math.abs(v.base * v.aliq / 100 - n) <= 0.06) return `${cifra(v.base)} € × ${perc(v.aliq)} = ${cifra(n)} €`;
  return '';
}
// Dalla detrazione del mese al reddito dell'anno che l'azienda ha usato: il conto fatto al contrario.
export function redditoStimato(detrazione, anno, mese) {
  const a = detrazione * 365 / new Date(anno, mese, 0).getDate();
  if (!(a > 0) || a > 3105 || Math.abs(a - 1955) < 4) return null;
  return a > 1910 ? 28000 - (a - 1910) * 13000 / 1190 : 50000 - a * 22000 / 1910;
}

export function contiTasse(s) {
  const c = s.campi, R = REGOLE[s.anno], out = [], su = (titolo, passi, fa, foglio, nota) => out.push({ titolo, passi, fa: c2(fa), foglio, torna: foglio === undefined ? null : Math.abs(fa - foglio) <= 1, nota });
  const contributi = c2(s.voci.filter(v => PER_ID[v.id]?.gruppo === 'contributi').reduce((t, v) => t + v.tratt, 0));
  if (c.impPrev && c.impFisc && contributi) {
    const tolti = [['meno fondo pensione e sanità', s.voci.filter(v => ['fondopensione', 'sanitaria'].includes(v.id)).reduce((t, v) => t + v.tratt, 0)], ['meno la parte tassata a parte', s.aParte || 0]].filter(x => x[1]);
    const torna = Math.abs(c.impPrev - contributi - c.impFisc) > 1 && Math.abs(tolti.reduce((t, x) => t - x[1], c.impPrev - contributi) - c.impFisc) <= 0.05 ? tolti : [], n = torna.reduce((t, x) => t - x[1], c.impPrev - contributi);
    su('Imponibile fiscale', [['Imponibile INPS', cifra(c.impPrev)], ['meno i contributi', '−' + cifra(contributi)], ...torna.map(([t, v]) => [t, '−' + cifra(v)])], n, c.impFisc, Math.abs(n - c.impFisc) > 1 ? 'La differenza può venire da premi, rimborsi, fondo pensione o voci che contano solo per l\'INPS o solo per il fisco.' : Math.abs(n - c.impFisc) > 0.02 ? 'I pochi centesimi di differenza sono arrotondamenti.' : '');
  }
  if (!R || !c.impFisc) return out;
  const netta = c.irpefNetta ?? s.voci.find(v => v.id === 'irpef')?.tratt;
  if (c.irpefLorda) {
    const passi = []; let giu = 0, tot = 0;
    for (const [fino, a] of R.scaglioni) { const x = Math.min(c.impFisc, fino / 12) - giu; if (x <= 0) break; passi.push([`${giu ? 'gli altri' : 'i primi'} ${cifra(x)} € × ${perc(a * 100)}`, cifra(x * a)]); tot += x * a; giu = fino / 12; }
    su('IRPEF lorda', passi, tot, c.irpefLorda, Math.abs(tot - c.irpefLorda) > 1 ? 'Non è uguale: può succedere con premi, mensilità in più, conguagli o se hai chiesto un\'aliquota diversa.' : `Gli scaglioni sono annuali: 28.000 € l'anno sono ${cifra(28000 / 12)} € al mese.`);
  }
  if (c.detrLav && s.mese) {
    const r = redditoStimato(c.detrLav, s.anno, s.mese), g = new Date(s.anno, s.mese, 0).getDate();
    if (r > 0) su('Detrazione lavoro', [['Reddito dell\'anno stimato dall\'azienda, circa', cifra(Math.round(r / 100) * 100, 0)], [r > 28000 ? '1.910 × (50.000 − reddito) ÷ 22.000' : '1.910 + 1.190 × (28.000 − reddito) ÷ 13.000', cifra(c.detrLav * 365 / g)], [`× ${g} giorni ÷ 365`, cifra(c.detrLav)]], c.detrLav, undefined, 'Il reddito non è scritto sul foglio: l\'ho ricavato facendo il conto al contrario, quindi è indicativo.');
  }
  if (c.irpefLorda && netta !== undefined) {
    const sconti = [['la detrazione lavoro', c.detrLav], ['l\'altra detrazione', c.ultDetr], ['gli sconti per familiari', c.detrFam]].filter(x => x[1]);
    const n = Math.max(0, sconti.reduce((t, x) => t - x[1], c.irpefLorda));
    su('IRPEF netta', [['IRPEF lorda', cifra(c.irpefLorda)], ...sconti.map(([t, v]) => [`meno ${t}`, '−' + cifra(v)])], n, netta, Math.abs(n - netta) > 1 ? 'Non è uguale: potrebbe esserci uno sconto che non ho letto.' : '');
  }
  return out;
}
