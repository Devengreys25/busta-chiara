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
export function macchina({ rata, tasso, mesi, anticipo = 0 }) {
  const prestito = rata * perEuro(tasso, mesi);
  return { prestito, prezzo: prestito + anticipo, interessi: rata * mesi - prestito };
}
// Il mutuo normale copre l'80% del prezzo: il resto, e le spese, sono soldi da avere già.
export function casa({ rata, tasso, anni }) {
  const mutuo = rata * perEuro(tasso, anni * 12), prezzo = mutuo / 0.8, anticipo = prezzo - mutuo, agenzia = prezzo * MEDIE.agenzia, spese = MEDIE.speseCasa + mutuo * MEDIE.impostaMutuo;
  return { mutuo, prezzo, anticipo, agenzia, spese, servono: anticipo + agenzia + spese, interessi: rata * anni * 12 - mutuo };
}
// 50/30/20. Se le spese necessarie si sanno, quello che resta si divide 3 a 2, come nella regola.
export function dividi({ mese, necessarie = null }) {
  const n = necessarie === null ? mese * 0.5 : necessarie, resto = mese - n;
  return resto < 0 ? { manca: -resto } : { necessarie: n, piacere: resto * 0.6, via: resto * 0.4, su100: [n, resto * 0.6, resto * 0.4].map(x => x / mese * 100), cuscinetto: n * 3, mesi: resto > 0 ? Math.ceil(n * 3 / (resto * 0.4)) : null };
}
