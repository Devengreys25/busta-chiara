// Dove si trova una paga rispetto agli altri. Fonti, date e limiti in vault/Regole/Retribuzioni.md.
// Istat, settore privato: retribuzione lorda per ora retribuita, MEDIANA, per età e qualifica. Anno 2021.
const MEDIANE = {
  impiegato: { nome: 'Impiegato', plurale: 'gli impiegati', ore: [11.70, 14.54, 17.66] },
  operaio: { nome: 'Operaio', plurale: 'gli operai', ore: [10.24, 11.02, 11.56] },
  apprendista: { nome: 'Apprendista', plurale: 'gli apprendisti', ore: [9.03, 10.01, 10.28] },
};
export const QUALIFICHE = Object.entries(MEDIANE).map(([id, m]) => [id, m.nome]);
export const FASCE = ['15-29 anni', '30-49 anni', '50 anni e più'];
// Quanto sono cresciute le paghe dei contratti (indice Istat, dicembre 2021 = 100, giugno 2026 = 113,0). Porta i dati a oggi: è una stima.
const DAL_2021 = 1.13, DAL_2022 = 1.12;
// Istat 2022, tutto il privato: un decimo prende meno del primo, un decimo più del secondo.
const DECIMI = [8.42 * DAL_2022, 21.98 * DAL_2022];

export const fascia = eta => eta < 30 ? 0 : eta < 50 ? 1 : 2;
export const oraria = (ral, oreSettimana) => ral / (oreSettimana * 52);
export function posizione({ ral, eta, qualifica, oreSettimana = 40 }) {
  const m = MEDIANE[qualifica], tua = oraria(ral, oreSettimana), f = fascia(eta), eta3 = m.ore.map(x => x * DAL_2021), pari = eta3[f];
  return { tua, pari, fascia: f, eta3, plurale: m.plurale, scarto: (tua / pari - 1) * 100, decimi: DECIMI, zona: tua < DECIMI[0] ? 'basso' : tua > DECIMI[1] ? 'alto' : 'mezzo' };
}
