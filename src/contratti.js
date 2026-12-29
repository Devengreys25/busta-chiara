// I contratti collettivi (CCNL) che riconosciamo dal codice CNEL, obbligatorio in busta dal 1° maggio 2026 (DL 62/2026, art. 11).
// `articoli`: solo quelli controllati sull'indice del contratto. Fonti e date in vault/Regole/Contratti.md.
const H011 = {
  paga: 'da 206 a 219 (trattamento economico)', contingenza: 'da 206 a 219 (trattamento economico)', edr: 'da 206 a 219 (trattamento economico)',
  superminimo: 'da 206 a 219 (trattamento economico)', scatti: '205 (scatti di anzianità)', straordinario: '148 e 149 (lavoro straordinario e maggiorazione); 94 se sei part-time',
  maggiorazioni: '151 (lavoro notturno) e da 152 a 157 (domeniche e festivi)', festivita: 'da 152 a 157 (riposo settimanale e festività)', ferie: 'da 159 a 165 (ferie)', permessi: '158 (permessi retribuiti)',
  tredicesima: '220 (tredicesima mensilità)', quattordicesima: '221 (quattordicesima mensilità)', indennita: 'da 206 a 219 (qui c\'è anche l\'indennità di cassa)', trasferta: '179 (missioni)',
  malattia: 'da 184 a 196 (malattia e infortunio)', congedo: 'da 197 a 201 (maternità, paternità e congedo parentale)', permessi104: 'da 166 a 176 (congedi e permessi)',
  sindacato: '34 (contributi sindacali)', sanitaria: '104 (Fondo Est)', fondopensione: '107 (Fon.Te.)', bilaterale: 'da 19 a 23 (enti bilaterali)', assenzepagate: 'da 158 a 165 (permessi e ferie)',
};
// Lordo al mese a tempo pieno: paga base + contingenza (per i Quadri anche l'indennità di funzione). Fonti in vault/Regole/Contratti.md.
const PAGHE_H011 = {
  mensilita: 14, mese14: 7,
  tabelle: [
    { dal: '2026-11-01', livelli: { Q: 3044.98, 1: 2558.80, 2: 2280.93, 3: 2022.31, 4: 1816.68, 5: 1689.63, 6: 1568.09, 7: 1420.20 } },
    { dal: '2027-02-01', livelli: { Q: 3114.42, 1: 2621.36, 2: 2335.04, 3: 2068.56, 4: 1856.68, 5: 1725.77, 6: 1600.53, 7: 1447.98 } },
  ],
  scatti: { ogniAnni: 3, massimo: 10, importo: { Q: 25.46, 1: 24.84, 2: 22.83, 3: 21.95, 4: 20.66, 5: 20.30, 6: 19.73, 7: 19.47 } },
};
export const CONTRATTI = {
  H011: { nome: 'Commercio e terziario (Confcommercio)', articoli: H011, paghe: PAGHE_H011, situazioni: { apprendista: 'da 46 a 69', parttime: 'da 80 a 102; il 94 parla delle ore in più', termine: 'da 71 a 79' } },
  C011: { nome: 'Metalmeccanici industria (Federmeccanica)' },
  C030: { nome: 'Metalmeccanici artigiani' },
  H052: { nome: 'Turismo (Federalberghi, Faita)' },
};
// «205» → «articolo 205», «da 148…» → «articoli da 148…»
export const diArticoli = t => (/^\d+ \(/.test(t) && !t.includes(';') ? 'articolo ' : 'articoli ') + t;
export const ARCHIVIO_CNEL = 'https://www.cnel.it/Archivio-Contratti-Collettivi/Archivio-Nazionale-dei-contratti-e-degli-accordi-collettivi-di-lavoro';

export const SITUAZIONI = {
  apprendista: { nome: 'Apprendistato', testo: ['Sei un dipendente vero, con in più la formazione. Per questo la paga può partire più bassa e salire con il tempo: di quanto lo dice il contratto.', 'Paghi meno contributi: di solito il 5,84% invece del 9,19%. Quindi, a parità di lordo, ti resta di più.', 'Controlla il livello scritto sul cedolino e a che punto sei del percorso: la paga dipende da quello.'] },
  parttime: { nome: 'Part-time', testo: ['Paga, tredicesima e ferie seguono le ore che fai. Sul cedolino cerca la percentuale di part-time: deve essere quella firmata nel contratto.', 'Le ore in più fino al tempo pieno si chiamano «lavoro supplementare», non straordinario. La maggiorazione può essere diversa.'] },
  termine: { nome: 'Tempo determinato', testo: ['Stesse regole di chi è fisso con lo stesso lavoro: ferie, tredicesima e TFR maturano anche per te, in proporzione ai mesi.', 'L\'ultimo cedolino è diverso dagli altri: dentro ci trovi ferie non fatte, ratei e ricalcolo delle tasse. Tienilo da parte.'] },
  stage: { nome: 'Stage o tirocinio', testo: ['Sulla carta non è un lavoro dipendente: ricevi un\'indennità, non uno stipendio. Quindi di solito niente contributi per la pensione, ferie pagate o tredicesima.', 'Non c\'è un CCNL da guardare. Il minimo dell\'indennità per gli stage fuori dalla scuola lo decide la Regione.'] },
};
