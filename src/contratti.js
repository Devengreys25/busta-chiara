// I contratti collettivi (CCNL) che riconosciamo dal codice CNEL, obbligatorio in busta dal 1° maggio 2026 (DL 62/2026, art. 11).
// `articoli`: solo quelli controllati sull'indice del contratto. Fonti e date in vault/Regole/Contratti.md.
import { MIO, TABELLE } from './tabelle.js';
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
  mensilita: 14, divisore: 168, doveExtra: 'Straordinario e maggiorazioni: articoli 148 e 149. La numerazione cambia fra le edizioni del testo: cerca il titolo «lavoro straordinario».',
  extra: [['Di giorno, fino a 48 ore a settimana', 15], ['Di giorno, oltre le 48 ore', 20], ['Di domenica o festa', 30, true], ['Di notte', 50, true]],
  // Dimissioni, giorni di calendario: fino a 5 anni, fino a 10, oltre.
  preavviso: { Q: [45, 60, 90], 1: [45, 60, 90], 2: [20, 30, 45], 3: [20, 30, 45], 4: [15, 20, 30], 5: [15, 20, 30], 6: [10, 15, 15], 7: [10, 15, 15] },
  mese14: 7, nome14: 'quattordicesima', ordine: ['Q', '1', '2', '3', '4', '5', '6', '7'], solito: '4', etichetta: l => l === 'Q' ? 'Quadro' : `${l}° livello`,
  avviso: 'senza il «terzo elemento», che cambia da provincia a provincia',
  tabelle: [
    { dal: '2026-11-01', livelli: { Q: 3044.98, 1: 2558.80, 2: 2280.93, 3: 2022.31, 4: 1816.68, 5: 1689.63, 6: 1568.09, 7: 1420.20 } },
    { dal: '2027-02-01', livelli: { Q: 3114.42, 1: 2621.36, 2: 2335.04, 3: 2068.56, 4: 1856.68, 5: 1725.77, 6: 1600.53, 7: 1447.98 } },
  ],
  scatti: { dove: 'Sta scritto all\'articolo 205.', ogniAnni: 3, massimo: 10, importo: { Q: 25.46, 1: 24.84, 2: 22.83, 3: 21.95, 4: 20.66, 5: 20.30, 6: 19.73, 7: 19.47 } },
};
// Sezione 1. Totale = minimo + contingenza + E.D.R. 10,33 + elemento aggiuntivo (EAR). Cambia solo il minimo.
const I192_FISSI = { A: 539.82 + 118.89, A1: 533.72 + 65.18, 'B plus': 529.40 + 81.34, B: 529.40 + 81.34, 'B1 plus': 525.33 + 40.28, B1: 525.33 + 40.28, 'C plus': 522.02 + 46.17, C: 522.02 + 46.17, C1: 519.97 + 51.90, D: 514.29 + 50.61 };
const I192_ORDINE = Object.keys(I192_FISSI);
const i192 = (dal, ...minimi) => ({ dal, livelli: Object.fromEntries(I192_ORDINE.map((l, i) => [l, Math.round((minimi[i] + I192_FISSI[l] + 10.33) * 100) / 100])) });
const PAGHE_I192 = {
  mensilita: 14, divisore: 167, fattoreExtra: 14 / 12, doveExtra: 'Articolo 11, «lavoro straordinario, festivo e notturno».',
  extra: [['Di giorno', 30], ['Di notte', 50, true], ['Di festa, di giorno', 65, true], ['Di festa, di notte', 85, true]],
  mese14: 6, nome14: 'premio annuo', ordine: I192_ORDINE, solito: 'B1', etichetta: l => `Livello ${l}`,
  avviso: 'solo per la Sezione 1, cioè le concessionarie. Le altre sezioni hanno minimi più bassi',
  tabelle: [
    i192('2026-08-01', 3137.09, 2803.37, 2563.04, 2469.60, 2349.52, 2256.06, 2069.14, 1975.70, 1802.17, 1334.92),
    i192('2027-01-01', 3240.30, 2895.60, 2647.36, 2550.85, 2426.82, 2330.28, 2137.21, 2040.70, 1861.46, 1378.84),
    i192('2027-08-01', 3335.57, 2980.74, 2725.20, 2625.85, 2498.17, 2398.79, 2200.05, 2100.70, 1916.19, 1419.38),
    i192('2028-01-01', 3430.84, 3065.88, 2803.04, 2700.85, 2569.52, 2467.30, 2262.89, 2160.70, 1970.92, 1459.92),
  ],
  scatti: { dove: 'Nel contratto cerca «aumenti di anzianità».', ogniAnni: 2, massimo: 9, importo: { A: 36.48, A1: 33.58, 'B plus': 30.68, B: 30.68, 'B1 plus': 28.59, B1: 28.59, 'C plus': 26.47, C: 26.47, C1: 25.49, D: 24.17 } },
};
const I192 = {
  festivita: '15 (giorni festivi)', ferie: '18 (ferie)', permessi: '17 (permessi)', malattia: '21 e 22 (malattia e infortuni)', congedo: '23 (maternità, paternità e congedi)', assenzepagate: '17 e 18 (permessi e ferie)', smart: '11 (lavoro agile e telelavoro)',
};
// I codici delle agenzie per il lavoro: non dicono quanto ti pagano, lo dice il contratto dell'azienda dove lavori.
export const AGENZIE = ['V212', 'V213'];
export const CONTRATTI = {
  H011: { nome: 'Commercio e terziario (Confcommercio)', articoli: H011, paghe: PAGHE_H011, situazioni: { apprendista: 'da 46 a 69', parttime: 'da 80 a 102; il 94 parla delle ore in più', termine: 'da 71 a 79' } },
  I192: { nome: 'Autostrade e trafori', articoli: I192, paghe: PAGHE_I192, situazioni: { apprendista: '10', parttime: '8', termine: '7', agenzia: '9' } },
  C011: { nome: 'Metalmeccanici industria (Federmeccanica)', paghe: TABELLE.C011 },
  C018: { nome: 'Metalmeccanici piccola industria (Confapi)', paghe: TABELLE.C018 },
  C030: { nome: 'Metalmeccanici artigiani', paghe: TABELLE.C030 },
  H05Y: { nome: 'Bar, ristoranti e mense (Fipe)', paghe: TABELLE.H05Y },
  H052: { nome: 'Turismo, alberghi (Federalberghi, Faita)', paghe: TABELLE.H052 },
  I100: { nome: 'Logistica, corrieri e trasporto merci', paghe: TABELLE.I100 },
  T151: { nome: 'Cooperative sociali', paghe: TABELLE.T151 },
  K511: { nome: 'Pulizie e multiservizi', paghe: TABELLE.K511 },
  H442: { nome: 'Studi professionali (Confprofessioni)', paghe: TABELLE.H442 },
  E012: { nome: 'Industria alimentare', paghe: TABELLE.E012 },
  H008: { nome: 'Supermercati e grande distribuzione', paghe: TABELLE.H008 },
  H501: { nome: 'Lavoro domestico' },
  F012: { nome: 'Edilizia industria e cooperative' },
  F015: { nome: 'Edilizia artigiana e piccola industria' },
  J241: { nome: 'Banche' },
  B011: { nome: 'Chimico e farmaceutico' },
  B371: { nome: 'Gomma e plastica' },
  D014: { nome: 'Tessile e abbigliamento' },
  H515: { nome: 'Acconciatura ed estetica' },
  HV17: { nome: 'Vigilanza privata' },
  H121: { nome: 'Farmacie private' },
  V212: { nome: 'Agenzie per il lavoro (Assolavoro)' },
  V213: { nome: 'Agenzie per il lavoro (Assosomm)' },
};
// Non è un codice CNEL, quindi non può comparire in un cedolino: è il contratto scritto a mano.
export const A_MANO = '*';
export const conPaghe = Object.entries(CONTRATTI).filter(([, c]) => c.paghe).sort((a, b) => a[1].nome.localeCompare(b[1].nome));
CONTRATTI[A_MANO] = { nome: 'Un altro: scrivo io i numeri', paghe: MIO };
// «205» → «articolo 205», «da 148…» → «articoli da 148…»
export const diArticoli = t => (/^\d+(?: \(|$)/.test(t) && !t.includes(';') ? 'articolo ' : 'articoli ') + t;
export const ARCHIVIO_CNEL = 'https://www.cnel.it/Archivio-Contratti-Collettivi/Archivio-Nazionale-dei-contratti-e-degli-accordi-collettivi-di-lavoro';

export const SITUAZIONI = {
  apprendista: { nome: 'Apprendistato', testo: ['Sei un dipendente vero, con in più la formazione. Per questo la paga può partire più bassa e salire con il tempo: di quanto lo dice il contratto.', 'Paghi meno contributi: di solito il 5,84% invece del 9,19%. Quindi, a parità di lordo, ti resta di più.', 'Controlla il livello scritto sul cedolino e a che punto sei del percorso: la paga dipende da quello.'] },
  parttime: { nome: 'Part-time', testo: ['Paga, tredicesima e ferie seguono le ore che fai. Sul cedolino cerca la percentuale di part-time: deve essere quella firmata nel contratto.', 'Le ore in più fino al tempo pieno si chiamano «lavoro supplementare», non straordinario. La maggiorazione può essere diversa.'] },
  termine: { nome: 'Tempo determinato', testo: ['Stesse regole di chi è fisso con lo stesso lavoro: ferie, tredicesima e TFR maturano anche per te, in proporzione ai mesi.', 'L\'ultimo cedolino è diverso dagli altri: dentro ci trovi ferie non fatte, ratei e ricalcolo delle tasse. Tienilo da parte.'] },
  agenzia: { nome: 'Lavoro tramite agenzia', testo: ['Ti assume l\'agenzia, ma lavori in un\'altra azienda. Puoi essere a tempo indeterminato con la prima e a termine con la seconda: sono due rapporti diversi. La paga deve essere quella dei colleghi assunti lì, a parità di livello e mansione: conta il CCNL dell\'azienda, non quello dell\'agenzia.', 'Se l\'agenzia ti ha assunto a tempo indeterminato puoi ricevere due fogli al mese. Uno è del rapporto con l\'agenzia ed è quasi vuoto; quello con il netto è dell\'assegnazione.', 'L\'«indennità di disponibilità» è quanto prendi al mese se l\'agenzia non ha un posto da darti. Se stai lavorando, è solo scritta lì.', 'I premi di risultato dei colleghi spettano anche a te, a parità di lavoro: lo ha ribadito la Cassazione a maggio 2026. Se non li vedi, chiedi. Un sindacato dei lavoratori in somministrazione può aiutarti.', 'Spesso la paga è a ore: nei mesi con più giorni lavorativi il netto sale, in quelli corti scende. Non è un errore.'] },
  stage: { nome: 'Stage o tirocinio', testo: ['Sulla carta non è un lavoro dipendente: ricevi un\'indennità, non uno stipendio. Quindi di solito niente contributi per la pensione, ferie pagate o tredicesima.', 'Non c\'è un CCNL da guardare. Il minimo dell\'indennità per gli stage fuori dalla scuola lo decide la Regione.'] },
};
