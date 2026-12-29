import { euro, ogniCento } from './controlli.js';
import { contoPensione, ripartisci, spesaInps } from './destinazioni.js';
import { blocco, campoBlu, el, foglio, perc, riga } from './pezzi.js';
import { parla, pilaScatole } from './pizzeria.js';

const link = (testo, href) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, testo);
const tondo = n => (n >= 10 ? `${Math.round(n)} €` : euro(n));
const testa = (barra, prima, grande, battuta, indietro) => campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, el('span', { className: 'prima' }, prima), el('span', { className: 'importo' }, grande)), parla(battuta).nodo, indietro && el('div', { className: 'azioni' }, el('button', { onclick: indietro }, 'Torna alla busta'))));
// Barre che partono da zero: un ciocco per le tasse, una scatola per la pensione.
const barre = (dati, classe, valore) => { const max = Math.max(...dati.map(d => d.su100)); return el('div', { className: `righe barre ${classe}` }, dati.map(d => riga([d.nome, el('i', { style: `width:${d.su100 / max * 100}%` })], valore(d), el('p', {}, d.cosa)))); };

export function paginaTasse({ barra, piede, s, indietro }) {
  const mie = s && ogniCento(s)?.find(p => p.id === 'irpef')?.euro, tot = mie > 0 ? mie : 100, voci = ripartisci(tot);
  return [testa(barra, mie > 0 ? 'Dove vanno le tue tasse del mese' : 'Dove vanno 100 € di tasse', tondo(tot), `${tondo(voci[0].euro)} in pensioni e aiuti, ${tondo(voci[1].euro)} in sanità, ${tondo(voci[3].euro)} in scuola. Tocca un ciocco e ti dico cosa brucia.`, indietro),
    foglio('affianca',
      blocco('Ciocco per ciocco', barre(voci, 'ciocchi', d => el('b', {}, tondo(d.euro), el('small', {}, perc(d.su100)))), el('p', { className: 'tenue' }, 'Percentuali del 2024, dal prospetto dell\'Agenzia delle Entrate. Sommano a 99,9 per via degli arrotondamenti.')),
      blocco('Non c\'è un tubo diretto', el('p', {}, 'La tua IRPEF finisce in una cassa comune con l\'IVA e le altre tasse. Nessuno può dire che il tuo euro sia andato proprio a un ospedale: il conto divide le tue tasse come lo Stato divide le sue spese.'),
        el('p', {}, 'Le addizionali fanno eccezione: quelle vanno alla tua Regione e al tuo Comune.')),
      blocco('Un pezzetto lo decidi tu', el('p', {}, 'Con la dichiarazione dei redditi scegli a chi dare l\'8, il 5 e il 2 per mille della tua IRPEF: Stato o confessioni religiose, associazioni e ricerca, partiti. Non paghi un euro in più.')),
      blocco('Il tuo conto esatto', el('p', {}, 'Nella dichiarazione precompilata l\'Agenzia delle Entrate ti mostra lo stesso prospetto con le tue cifre. In quello del 2026 la sanità è al 18%, l\'istruzione all\'11% e gli interessi all\'8,4%. Qui usiamo il 2024 perché è l\'ultimo che abbiamo trovato completo di tutte le voci.'),
        el('p', { className: 'tenue' }, 'Fonti: ', link('Agenzia delle Entrate', 'https://www.agenziaentrate.gov.it/portale/documents/d/guest/la-destinazione-delle-imposte-'), ', ', link('le percentuali 2024', 'https://www.robinreport.it/it/robin-report/analisi-fiscale-2024-istruzione-sanita-e-welfare-sotto-pressione-mentre-aumentano-le'), ', ', link('quelle del 2026', 'https://www.ilsole24ore.com/art/dove-finiscono-nostre-tasse-l-indicazione-specchietto-modello-730-AID2K0XD'), '.')),
      piede())];
}

export function paginaPensione({ barra, piede, s, indietro }) {
  const appr = s?.qualifica === 'apprendista', mio = s && (s.campi.impPrev > 0 ? s.campi.impPrev : s.voci.find(v => v.id === 'ivs')?.tratt / (appr ? 0.0584 : 0.0919)), vero = mio > 0, c = contoPensione(vero ? mio : 1000, appr), altri = appr ? 'l\'azienda e lo Stato' : 'l\'azienda';
  const inps = spesaInps();
  return [testa(barra, vero ? 'Questo mese metti da parte' : 'Su 1.000 € lordi metti da parte', tondo(c.conto), `Di questi, ${tondo(c.tu)} li hai messi tu. Gli altri ${tondo(c.altri)} li mette${appr ? 'no' : ''} ${altri}, e in busta di solito non si vedono.`, indietro),
    foglio('affianca',
      blocco('Chi riempie le scatole', el('figure', { className: 'sala scatole33' }, pilaScatole(c.tue33, 33)), el('div', { className: 'legenda33' }, el('span', {}, el('i', {}), `Tu, circa ${c.tue33}`), el('span', {}, el('i', { className: 'loro' }), `${appr ? 'Azienda e Stato' : 'Azienda'}, circa ${33 - c.tue33}`)), el('p', {}, 'Sono 33 scatole ogni 100 € di paga lorda.')),
      blocco('Chi le mangia oggi', el('p', {}, 'Non è un salvadanaio. I contributi di chi lavora oggi pagano le pensioni di oggi. A te resta scritto il credito, e la tua pensione la pagherà chi lavorerà allora.'),
        barre(inps, 'asporto', d => el('b', {}, perc(d.su100, 0))),
        el('p', { className: 'tenue' }, 'Come l\'INPS ha speso 425,6 miliardi in prestazioni nel 2025. Li paga con 294 miliardi di contributi e altri 165 arrivati dallo Stato, cioè dalle tasse.')),
      blocco('E le tue quando arrivano?', el('p', { className: 'verdetto-grande' }, `${vero ? 'Questo mese vale' : '1.000 € di paga valgono'} circa ${Math.round(c.annua)} € di pensione in più all'anno, finché vivi.`),
        el('p', {}, `È il conto con le regole di oggi: ${tondo(c.conto)} moltiplicati per il 5,514%, cioè il coefficiente di chi esce a 67 anni nel 2027 e 2028. Lordi, e in soldi di oggi.`),
        el('p', {}, 'Nel frattempo il credito cresce ogni anno con l\'economia italiana. Il coefficiente invece si aggiorna ogni due anni, e se si vive di più scende. Per questo è un ordine di grandezza, non una promessa.')),
      blocco('Malattia e disoccupazione?', el('p', {}, 'Il 9,19% che ti tolgono va solo alla pensione, anche di invalidità o ai superstiti. Malattia, maternità e NASpI si pagano con altri contributi, che di solito versa l\'azienda a parte.'),
        el('p', {}, 'Il tuo conto vero è gratis sul sito dell\'INPS: si chiama estratto conto contributivo. Guarda che ci siano tutti i mesi lavorati.'),
        el('p', { className: 'tenue' }, 'Fonti: ', link('INPS, rendiconto 2025', 'https://www.inps.it/content/dam/inps-site/pdf/datiebilanci/bilanci-e-rendiconti/rendicontigenerali/documents/2025/Consuntivo_2025_Sintesi.pdf'), ', ', link('INPS, calcolo della pensione', 'https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.49949.il-calcolo-della-pensione.html'), ', decreto 16 ottobre 2026 sui ', link('coefficienti', 'https://www.escap.it/approfondimenti/coefficienti-trasformazione-pensione-2027-2028'), '.')),
      piede())];
}
