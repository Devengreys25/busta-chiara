// Che rata reggo, e come si divide la paga. Numeri e fonti in vault/Regole/Rate-e-risparmio.md: sono medie, da rivedere ogni tanto.
export const MEDIE = { quando: 'ottobre 2026', mutuo: 3.75, prestito: 10.8, macchina: 290, speseCasa: 6000, agenzia: 0.0366, impostaMutuo: 0.0025, scorta: 0.1 };

// Quanto si ottiene in prestito per ogni euro di rata.
export const perEuro = (tasso, mesi) => { const i = tasso / 1200; return i ? (1 - (1 + i) ** -mesi) / i : mesi; };

// La rata più alta: tutte le rate insieme (e, per la macchina, anche il costo di usarla) stanno in un terzo del netto medio.
// Se la persona dice quanto spende, dopo le spese deve restare anche un decimo della paga da mettere via.
export function rataMassima({ mese, medio, altre = 0, spese = null, uso = 0 }) {
  const terzo = medio / 3 - altre - uso, avanza = spese === null ? Infinity : mese * (1 - MEDIE.scorta) - spese - altre - uso;
  return { rata: Math.max(0, Math.min(terzo, avanza)), terzo, avanza, frena: avanza < terzo ? 'spese' : 'terzo' };
}
export function macchina({ rata, tasso, mesi, budget = 0 }) {
  const prestito = rata * perEuro(tasso, mesi);
  return { prestito, prezzo: prestito + budget, interessi: rata * mesi - prestito };
}
// Il mutuo normale copre al massimo l'80% del prezzo: il resto, e le spese, sono soldi da avere già. Se si sa quanti sono, il prezzo si ferma lì.
const { agenzia: AG, impostaMutuo: IM, speseCasa: SP } = MEDIE;
export function casa({ rata, tasso, anni, budget = null }) {
  const tetto = rata * perEuro(tasso, anni * 12);
  let mutuo = tetto, prezzo = tetto / 0.8;
  if (budget !== null) {
    prezzo = Math.max(0, (budget - SP) / (0.2 + AG + 0.8 * IM)); mutuo = prezzo * 0.8;
    if (mutuo > tetto) { mutuo = tetto; prezzo = (budget - SP + tetto * (1 - IM)) / (1 + AG); }
  }
  const anticipo = prezzo - mutuo, agenzia = prezzo * AG, spese = SP + mutuo * IM;
  return { mutuo, prezzo, anticipo, agenzia, spese, servono: anticipo + agenzia + spese, interessi: mutuo / perEuro(tasso, anni * 12) * anni * 12 - mutuo, frena: mutuo < tetto - 1 ? 'budget' : 'rata' };
}

// E questa, la reggo? Esito: 'si', 'limite' (oltre l'85% di quello che si regge) o 'no', con quello che manca.
const giudizio = (serve, reggi) => serve > reggi + 0.5 ? 'no' : serve > reggi * 0.85 ? 'limite' : 'si';
export function provaMacchina({ prezzo, budget = 0, reggi, tasso, mesi, massimo = 84 }) {
  const prestito = Math.max(0, prezzo - budget), rata = prestito / perEuro(tasso, mesi), esito = prestito ? giudizio(rata, reggi) : 'si';
  const piu = [24, 36, 48, 60, 72, 84].find(m => m > mesi && m <= massimo && prestito / perEuro(tasso, m) <= reggi);
  return { esito, prestito, rata, interessi: rata * mesi - prestito, manca: Math.max(0, prestito - reggi * perEuro(tasso, mesi)), piu: esito === 'no' && piu ? { mesi: piu, rata: prestito / perEuro(tasso, piu), interessi: prestito / perEuro(tasso, piu) * piu - prestito } : null };
}
export function provaCasa({ prezzo, budget = 0, reggi, tasso, anni }) {
  const fatt = perEuro(tasso, anni * 12), costi = prezzo * AG + SP, serve = Math.max(0, (prezzo + costi - budget) / (1 - IM)), massimo = prezzo * 0.8, mutuo = Math.min(serve, massimo), rata = mutuo / fatt;
  // con quello che la banca presta e la rata che si regge, quanto manca nel budget
  const manca = Math.max(0, prezzo + costi - Math.min(massimo, reggi * fatt) * (1 - IM) - budget);
  return { esito: manca > 1 ? 'no' : giudizio(rata, reggi), mutuo, rata, manca, soldi: serve > massimo + 1, troppa: rata > reggi + 0.5, costi: costi + mutuo * IM, interessi: rata * anni * 12 - mutuo };
}
// 50/30/20. Se le spese necessarie si sanno, quello che resta si divide 3 a 2, come nella regola.
export function dividi({ mese, necessarie = null }) {
  const n = necessarie === null ? mese * 0.5 : necessarie, resto = mese - n;
  return resto < 0 ? { manca: -resto } : { necessarie: n, piacere: resto * 0.6, via: resto * 0.4, su100: [n, resto * 0.6, resto * 0.4].map(x => x / mese * 100), cuscinetto: n * 3, mesi: resto > 0 ? Math.ceil(n * 3 / (resto * 0.4)) : null };
}
