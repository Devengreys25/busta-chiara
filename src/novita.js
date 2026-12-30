// Lo sconto under 30 del 2027 (legge di bilancio 2027, comma 174): a chi spetta e quanto vale. Fonte: vault/Regole/2027.md.
import { anno } from './simula.js';

const c2 = n => Math.round(n * 100) / 100;
// quando: 'prima' del 2026, 'ora' (2026 o 2027), 'mai' avuto. eta: 'si' se sotto i 30 alla firma. tipo: 'fisso', 'apprendista', 'trasformato'.
export function spettaUnder30({ quando, eta, tipo }) {
  if (quando === 'prima') return { esito: 'no', perche: 'prima' };
  if (eta !== 'si') return { esito: 'no', perche: 'eta' };
  if (tipo !== 'fisso') return { esito: 'dubbio', perche: tipo };
  return { esito: quando === 'mai' ? 'futuro' : 'si' };
}
// Quanto resta in più in un anno intero. Con paghe basse lo sconto può far perdere il trattamento integrativo: la legge non lo chiarisce.
export function valoreUnder30({ ral, mensilita = 13 }) {
  const senza = anno({ ral, mensilita, regole: 2027 }), con = anno({ ral, mensilita, giovane: true, regole: 2027 });
  return { anno: c2(con.netto - senza.netto), mese: c2(con.mese - senza.mese), incerto: ral < 14000 };
}
