// Due mesi a confronto. Ogni causa ha un effetto sul netto, e tutte insieme fanno ESATTAMENTE la differenza: niente resti nascosti.
import { CONTRATTI } from './contratti.js';
import { PER_ID } from './voci.js';

const c2 = n => Math.round(n * 100) / 100;
export const netto = s => s.campi.netto ?? c2(s.campi.totComp - s.campi.totTratt);
const quando = s => s.anno * 100 + s.mese;
const ORARIE = ['paga', 'smart', 'ferie', 'permessi', 'festivita', 'assenzapagata', 'malattia', 'congedo', 'permessi104'];
const aOre = v => ORARIE.includes(v.id) && v.ore > 0 && v.comp > 0;

// Dice perché due cedolini non si possono confrontare, oppure null.
export function perchéNo(a, b) {
  if (![a, b].every(s => s.mese && s.anno)) return 'Di uno dei due cedolini non trovo il mese: senza non so quale viene prima.';
  if (quando(a) === quando(b)) return 'I due cedolini sono dello stesso mese. Me ne serve uno di un mese diverso.';
  if (![a, b].every(s => Number.isFinite(netto(s)))) return 'Di uno dei due cedolini non trovo il netto.';
  return null;
}

export function confronta(x, y) {
  const [a, b] = quando(x) < quando(y) ? [x, y] : [y, x], cause = [];
  const metti = (id, effetto, dati = {}) => { if (Math.abs(effetto) >= 0.005) cause.push({ id, effetto: c2(effetto), ...dati }); };
  const somma = (s, f) => s.voci.filter(f).reduce((t, v) => t + v.comp - v.tratt, 0);

  // Paga a ore: quanto dipende dalla tariffa e quanto dal numero di ore pagate
  const ore = s => s.voci.filter(aOre).reduce((t, v) => t + v.ore, 0), soldi = s => s.voci.filter(aOre).reduce((t, v) => t + v.comp, 0);
  const aOreTutti = [a, b].every(s => s.ore && ore(s) >= 20);
  if (aOreTutti) {
    const ha = ore(a), hb = ore(b), ta = soldi(a) / ha, tb = soldi(b) / hb;
    const perOre = c2((hb - ha) * ta);
    const t = CONTRATTI[b.ccnl]?.paghe?.tabelle.find(k => { const [an, me] = k.dal.split('-').map(Number), q = an * 100 + me; return q > quando(a) && q <= quando(b); });
    metti('tariffa', c2(soldi(b) - soldi(a)) - perOre, { prima: ta, dopo: tb, aumento: t?.dal || null });
    metti('ore', perOre, { prima: ha, dopo: hb });
  }
  const resta = v => !(aOreTutti && aOre(v));
  for (const id of new Set([...a.voci, ...b.voci].filter(v => v.id && resta(v)).map(v => v.id))) {
    const va = somma(a, v => v.id === id && resta(v)), vb = somma(b, v => v.id === id && resta(v));
    metti(id, vb - va, { prima: c2(Math.abs(va)), dopo: c2(Math.abs(vb)), gruppo: PER_ID[id].gruppo });
  }
  metti('sconosciute', somma(b, v => !v.id) - somma(a, v => !v.id));
  const totale = c2(netto(b) - netto(a));
  metti('altro', totale - cause.reduce((t, c) => t + c.effetto, 0));
  cause.sort((p, q) => Math.abs(q.effetto) - Math.abs(p.effetto));
  const ratei = b.ratei.map(r => ({ id: r.id, dopo: r.saldo, prima: a.ratei.find(k => k.id === r.id)?.saldo })).filter(r => r.prima !== undefined);
  return { a, b, totale, cause, ratei };
}
