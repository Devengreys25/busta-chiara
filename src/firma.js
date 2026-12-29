// Prima di firmare: cosa deve esserci scritto. Fonti e date in vault/Regole/Primo-lavoro.md.
export const LETTERA = [
  { id: 'ccnl', nome: 'Il contratto collettivo', breve: 'nome o codice CNEL, tipo H011', perche: 'Decide paga minima, ferie, straordinari e preavviso. Senza il nome non puoi controllare niente. Per legge possono dirtelo anche dopo, entro un mese: chiedilo prima.', chiedi: 'quale contratto collettivo applicate, con il codice CNEL' },
  { id: 'livello', nome: 'Il livello e cosa farai', breve: 'per esempio «4° livello, addetto vendite»', perche: 'Il livello decide la paga minima e deve corrispondere al lavoro vero. Se farai cose più difficili di quelle scritte, il livello giusto è più alto.', chiedi: 'il livello e le mansioni' },
  { id: 'paga', nome: 'La paga lorda', breve: 'al mese o all\'anno, e in quante mensilità', perche: 'La stessa RAL divisa in 13 o 14 mensilità dà una busta diversa ogni mese. «1.500 netti» detto a voce non basta: il netto cambia da persona a persona, il lordo no.', chiedi: 'la paga lorda e il numero di mensilità' },
  { id: 'durata', nome: 'Quando inizia e se finisce', breve: 'fisso, oppure a termine con una data', perche: 'Se c\'è una data di fine è a tempo determinato, e deve essere scritto. Se non è scritta nessuna data, chiedi conferma che sia a tempo indeterminato.', chiedi: 'se il contratto è a tempo indeterminato o a termine, e le date' },
  { id: 'prova', nome: 'La prova', breve: 'quanto dura', perche: 'Durante la prova si può finire da un giorno all\'altro, tu e loro. Va scritta, e la legge mette un massimo: qui sotto lo calcoli.', chiedi: 'quanto dura il periodo di prova' },
  { id: 'orario', nome: 'L\'orario e la sede', breve: 'quante ore, quali giorni, dove', perche: 'Con il part-time devono esserci anche i giorni e gli orari, non solo le ore totali.', chiedi: 'l\'orario di lavoro, i giorni e la sede' },
  { id: 'extra', nome: 'Le ore in più', breve: 'come sono pagate', perche: 'Se leggi «straordinari compresi» o «forfait», chiedi quante ore copre: oltre quelle dovrebbero pagarti.', chiedi: 'come vengono pagati gli straordinari' },
  { id: 'ferie', nome: 'Ferie e preavviso', breve: 'anche solo «come da contratto collettivo»', perche: 'Possono rimandare al contratto collettivo, ed è normale. Allora però devono dirti quale, e farti vedere il testo.', chiedi: 'le ferie e il preavviso previsti' },
];
// Contratto fisso: al massimo sei mesi, meno se lo dice il contratto collettivo. A termine: un giorno di lavoro ogni 15 di calendario.
export function provaMassima(mesi) {
  if (!mesi) return { testo: '6 mesi', nota: 'È il massimo di legge. Se il contratto collettivo ne prevede meno, vale quello.' };
  const giorni = Math.floor(mesi * 365 / 12 / 15), n = Math.max(2, mesi <= 6 ? Math.min(15, giorni) : mesi < 12 ? Math.min(30, giorni) : giorni);
  return { testo: `${n} giorni di lavoro`, nota: 'Un giorno ogni 15 di calendario, e mai meno di 2. Contano i giorni in cui lavori davvero. Il contratto collettivo può prevederne meno.' };
}
export const letteraFirma = mancano => `Buongiorno, grazie per la proposta. Prima di firmare vorrei vedere scritte alcune cose: ${mancano.length > 1 ? `${mancano.slice(0, -1).map(x => x.chiedi).join('; ')}; e ${mancano.at(-1).chiedi}` : mancano[0].chiedi}. Potete aggiungerle o mandarmele? Grazie.`;
