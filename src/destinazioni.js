// Dove vanno le tasse e i contributi. Fonti e date in vault/Regole/Destinazioni.md.
// Prospetto «Destinazione delle imposte» dell'Agenzia delle Entrate, anno 2024: percentuali, somma 99,9 per arrotondamento.
export const TASSE = [
  ['Pensioni e aiuti', 20.3, 'Le pensioni che i contributi da soli non coprono, l\'invalidità, l\'assegno unico, gli aiuti a chi non ha reddito.'],
  ['Sanità', 16, 'Ospedali, medici di base, pronto soccorso, farmaci, prevenzione.'],
  ['Case e territorio', 10.7, 'Edilizia, urbanistica, acqua, illuminazione. Nel 2024 è molto più alta del solito: in un prospetto precedente era l\'1,8%. Probabilmente pesano i bonus edilizi.'],
  ['Scuola e università', 9.6, 'Dall\'asilo all\'università: insegnanti, edifici, mense, borse di studio.'],
  ['Interessi sul debito', 9, 'Lo Stato ha chiesto soldi in prestito e ci paga gli interessi. Non comprano niente di nuovo.'],
  ['Economia e lavoro', 8.4, 'Aiuti alle imprese, agricoltura, energia, comunicazioni, politiche per il lavoro.'],
  ['Difesa e sicurezza', 7.2, 'Forze armate, polizia, vigili del fuoco, tribunali e carceri.'],
  ['Macchina pubblica', 7, 'Ministeri, Parlamento, uffici, fisco: quello che serve per far funzionare il resto.'],
  ['Trasporti', 5.3, 'Strade, ferrovie, porti, autobus.'],
  ['Unione europea', 2.2, 'La quota dell\'Italia nel bilancio comune.'],
  ['Ambiente', 2.2, 'Rifiuti, acque reflue, parchi, inquinamento.'],
  ['Cultura e sport', 2, 'Musei, biblioteche, spettacolo, impianti sportivi.'],
];
// INPS, rendiconto generale 2025: prestazioni istituzionali, in milioni di euro.
export const INPS = [
  ['Pensioni', 325067, 'Vecchiaia, anticipate e reversibilità, di privati e pubblici.'],
  ['Invalidità e inclusione', 36411, 'Invalidità civile, assegni sociali, assegno di inclusione. Li paga soprattutto lo Stato con le tasse.'],
  ['Famiglia', 26710, 'Quasi tutto è assegno unico per i figli. Anche qui paga lo Stato.'],
  ['Disoccupazione e altri aiuti al reddito', 19768, 'NASpI, malattia, cassa integrazione. Si pagano anche con contributi a parte, versati dall\'azienda.'],
  ['Altro', 17658, 'Le altre prestazioni, messe insieme dall\'INPS.'],
];
export const COMPUTO = 0.33, COEFFICIENTE = 0.05514;
const c2 = n => Math.round(n * 100) / 100;
export const ripartisci = euro => TASSE.map(([nome, su100, cosa]) => ({ nome, su100, cosa, euro: c2(euro * su100 / 100) }));
export function spesaInps() { const t = INPS.reduce((a, x) => a + x[1], 0); return INPS.map(([nome, mln, cosa]) => ({ nome, cosa, mln, su100: mln / t * 100 })); }

// Quanto entra nel conto della pensione con un certo imponibile INPS, e quanta pensione lorda vale con le regole di oggi.
export function contoPensione(imponibile, apprendista = false) {
  const conto = c2(imponibile * COMPUTO), tu = c2(imponibile * (apprendista ? 0.0584 : 0.0919));
  return { conto, tu, altri: c2(conto - tu), annua: c2(conto * COEFFICIENTE), tue33: apprendista ? 6 : 9 };
}
