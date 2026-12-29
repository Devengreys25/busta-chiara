// Il superminimo e cosa succede quando sale il minimo del contratto. Regola e fonti: vault/Regole/Superminimo.md.
import { prossimo, sommaScritto } from './strumenti.js';
const c2 = n => Math.round(n * 100) / 100;
// Assorbibile: l'aumento si prende dal superminimo, e solo quello che avanza alza la paga. Non assorbibile: si somma.
export function dopoAumento({ minimo, superminimo, aumento, assorbibile }) {
  const mangiato = assorbibile ? Math.min(superminimo, aumento) : 0;
  return { minimo: c2(minimo + aumento), superminimo: c2(superminimo - mangiato), mangiato: c2(mangiato), totale: c2(minimo + superminimo + aumento - mangiato), piu: c2(aumento - mangiato) };
}
// Dalla busta: quanto è, e se c'è scritto che tipo è. Null se non si vede.
export function dallaBusta(s) {
  const w = s?.scritto, minimo = sommaScritto(w); if (!s) return null;
  const voce = s.voci.filter(v => v.id === 'superminimo').reduce((t, v) => t + v.comp, 0), scritto = w ? w.superAss + w.superNo + w.super : 0, quanto = c2(scritto || voce);
  if (!(quanto > 0)) return minimo ? { minimo, superminimo: 0, tipo: null, poi: null } : null;
  const mese = s.anno && s.mese ? `${s.anno}-${String(s.mese).padStart(2, '0')}-01` : null, poi = mese && s.livello ? prossimo(s.ccnl, s.livello, mese) : null;
  return { minimo, superminimo: quanto, tipo: w?.superAss ? true : w?.superNo ? false : null, poi: poi && minimo && poi.minimo > minimo && poi.minimo - minimo < 400 ? { dal: poi.dal, aumento: c2(poi.minimo - minimo) } : null };
}
