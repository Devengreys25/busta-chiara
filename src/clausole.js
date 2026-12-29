// Cosa c'è dentro i contratti, oltre alla paga. Riassunti nostri; fonti e date in vault/Regole/Clausole.md.
// Ogni scheda: { id, titolo, grande, sotto, testo: [...], art }. grande e testo possono dipendere dal livello.
const per = (gruppi, l) => gruppi.find(([ll]) => ll.includes(l?.replace(' plus', '')))?.[1];
const PROVA = [[['A1', 'A'], '6 mesi'], [['C', 'B1', 'B'], '3 mesi'], [['C1', 'D'], '1 mese']];
const PREAVVISO = [[['A1', 'A'], ['2 mesi e 15 giorni', '3 mesi e 15 giorni', '4 mesi e 15 giorni']], [['B1', 'B'], ['1 mese e 15 giorni', '2 mesi', '2 mesi e 15 giorni']], [['C', 'C1', 'D'], ['1 mese', '1 mese e 15 giorni', '2 mesi']]];

const I192 = l => [
  { id: 'ferie', titolo: 'Ferie', grande: '20 giorni', sotto: 'di lavoro all\'anno', testo: ['Se lavori su sei giorni diventano 24.', 'Nella Sezione 1 del contratto salgono con gli anni: 25 giorni dopo 8 anni, 30 dopo 15.'], art: 'articoli 18 e 79' },
  { id: 'permessi', titolo: 'Permessi', grande: '56 ore', sotto: 'all\'anno, più due giornate', testo: ['Nelle 56 ore ci sono 32 ore al posto delle vecchie feste cancellate. Le due giornate sono in più: una sostituisce il 4 novembre.', 'Per un lutto: 5 giorni pagati, più il viaggio. Per il matrimonio: 15 giorni di fila pagati, 8 se sei a termine da almeno tre mesi.'], art: 'articolo 17' },
  { id: 'casa', titolo: 'Lavoro da casa', grande: '8 giorni', sotto: 'al mese, al massimo', testo: ['Serve un accordo scritto con l\'azienda, di almeno sei mesi.', 'Dalle 20 alle 8 hai diritto a staccare: niente messaggi a cui rispondere.', 'Chi ha figli fino a 12 anni ha la precedenza.'], art: 'articolo 11' },
  { id: 'extra', titolo: 'Ore in più', grande: '+30%', sotto: 'di giorno, fino a +85%', testo: ['Di giorno +30%, di notte +50%, in un giorno di festa +65%, in una notte di festa +85%.', 'Il limite è di 2 ore al giorno e 160 all\'anno.', 'Se ti richiamano al lavoro, ti pagano almeno 4 ore. Queste cifre sono della Sezione 1.'], art: 'articolo 68' },
  { id: 'malattia', titolo: 'Se ti ammali', grande: '365 giorni', sotto: 'di posto garantito', testo: ['Fino a 10 anni di anzianità: paga piena per 183 giorni, poi il 75% per altri 182. Dopo 10 anni i giorni diventano 426.', 'Fatti trovare in casa dalle 10 alle 12 e dalle 17 alle 19, tutti i giorni.', 'Finiti i giorni puoi chiedere altri 122 giorni di aspettativa, senza paga.'], art: 'articolo 21' },
  { id: 'studio', titolo: 'Se studi', grande: '150 ore', sotto: 'pagate, ogni tre anni', testo: ['Valgono per corsi di almeno 300 ore, se sei fisso e a tempo pieno. C\'è un limite di persone per azienda, quindi chiedile presto.', 'Per ogni esame hai un giorno di permesso.', 'Dopo 5 anni in azienda puoi fermarti fino a 11 mesi per studiare, senza paga ma con il posto.'], art: 'articolo 20' },
  { id: 'pensione', titolo: 'Soldi per dopo', grande: '2%', sotto: 'in più, se metti l\'1%', testo: ['È il fondo pensione Astri. Se versi l\'1% della paga, l\'azienda ne aggiunge almeno il 2%. Nella Sezione 1 aggiunge di più.', 'Se non ti iscrivi, quei soldi dell\'azienda non li prendi.', 'In più l\'azienda versa 13 € al mese per l\'assistenza sanitaria. Chiedi come usarla.'], art: 'articoli 47, 49 e 85' },
  { id: 'mensilita', titolo: 'Mensilità', grande: '14', sotto: 'tredicesima e premio annuo', testo: ['La tredicesima arriva fra il 27 novembre e il 15 dicembre.', 'La quattordicesima qui si chiama premio annuo e arriva con la busta di giugno. Conta da luglio a giugno.'], art: 'articoli 37 e 38' },
  { id: 'dimissioni', titolo: 'Se vai via', grande: 'La metà', sotto: 'del preavviso dell\'azienda', testo: [per(PREAVVISO, l) ? `Per il tuo livello l'azienda deve dartene ${per(PREAVVISO, l)[0]} fino a 5 anni, ${per(PREAVVISO, l)[1]} fino a 10, ${per(PREAVVISO, l)[2]} dopo. Se te ne vai tu, vale la metà.` : 'L\'azienda deve dare da 1 mese a 4 mesi e mezzo, secondo livello e anni. Se te ne vai tu, vale la metà.', 'Si conta solo dal 1° o dal 16 del mese: dare le dimissioni il 2 o il 15 cambia poco.', `Il periodo di prova${per(PROVA, l) ? ` per il tuo livello è di ${per(PROVA, l)}` : ' va da 1 a 6 mesi, secondo il livello'}.`], art: 'articoli 3 e 45' },
  { id: 'famiglia', titolo: 'Se arriva un figlio', grande: '100%', sotto: 'della paga in maternità', testo: ['L\'azienda aggiunge quello che manca all\'indennità INPS.', 'I papà hanno 2 giorni pagati in più di quelli di legge.', 'Congedo parentale: 80% per i primi due mesi, poi 30% per altri quattro.'], art: 'articoli 17 e 23' },
  { id: 'trasferta', titolo: 'In trasferta', grande: '30 €', sotto: 'al giorno, se dormi fuori', testo: ['Se stai via più di 12 ore ma torni a casa, sono 20 €.', 'Le ore di viaggio da passeggero si pagano al 40%.', 'Nella Sezione 1 anche la reperibilità si paga: dal 13,5% al 23,5% della paga di un giorno.'], art: 'articoli 40, 80 e 82' },
  { id: 'tutele', titolo: 'Se c\'è un problema', grande: '5 giorni', sotto: 'per difenderti', testo: ['Se l\'azienda ti contesta qualcosa deve scriverlo, e prima di una sanzione pesante deve aspettare 5 giorni. Usali: puoi farti aiutare da un sindacato.', 'Dopo due anni una vecchia sanzione non conta più.', 'Chi subisce violenza di genere ha fino a tre mesi di congedo a paga piena.'], art: 'articoli 27 e 53' },
];
const K511 = () => [
  { id: 'ferie', titolo: 'Ferie', grande: '22 giorni', sotto: 'di lavoro all\'anno', testo: ['Se lavori su sei giorni diventano 26. Due settimane ti spettano fra giugno e settembre.'] },
  { id: 'permessi', titolo: 'Permessi', grande: '40 ore', sotto: 'all\'anno, più 4 ex feste', testo: ['Matrimonio: 15 giorni. Lutto: 3 giorni pagati. Nascita di un figlio: 1 giorno.'] },
  { id: 'extra', titolo: 'Ore in più', grande: '+25%', sotto: 'di giorno, fino a +75%', testo: ['Di giorno +25%, di notte +50%, in un giorno di festa +65%, in una notte di festa +75%.', 'Al massimo 150 ore all\'anno.'] },
  { id: 'malattia', titolo: 'Se ti ammali', grande: '12 mesi', sotto: 'di posto garantito, su 36', testo: ['Operai: paga netta piena fino a 180 giorni, poi metà fino a 270.', 'Impiegati: paga piena per 5 mesi, poi metà per altri 7.'] },
  { id: 'appalto', titolo: 'Se cambia l\'appalto', grande: 'Resti', sotto: 'con la nuova azienda', testo: ['Se sei su quell\'appalto da almeno 4 mesi e le condizioni restano uguali, chi subentra ti assume, senza periodo di prova. È la clausola più importante di questo contratto.'] },
  { id: 'studio', titolo: 'Se studi', grande: '150 ore', sotto: 'pagate, ogni tre anni', testo: ['Per ogni esame universitario hai 2 giorni.'] },
  { id: 'pensione', titolo: 'Soldi per dopo', grande: '1%', sotto: 'in più, se metti l\'1%', testo: ['È il contributo dell\'azienda al fondo pensione: lo prendi solo se ti iscrivi.', 'Hai anche l\'assistenza sanitaria del Fondo Asim, pagata dall\'azienda.'] },
  { id: 'mensilita', titolo: 'Mensilità', grande: '14', sotto: 'tredicesima e quattordicesima', testo: ['La tredicesima arriva entro il 20 dicembre, la quattordicesima entro il 15 luglio.'] },
  { id: 'dimissioni', titolo: 'Se vai via', grande: '7 giorni', sotto: 'di preavviso, per gli operai', testo: ['Per gli impiegati è la metà di quello dell\'azienda: di solito due settimane nei primi cinque anni, di più ai livelli alti.'] },
  { id: 'tutele', titolo: 'Se c\'è un problema', grande: '5 giorni', sotto: 'per difenderti', testo: ['Hai 5 giorni per rispondere a una contestazione. Dopo due anni una vecchia sanzione non conta più.', 'Chi subisce violenza di genere ha fino a 90 giorni di congedo pagato.'] },
];
const C011 = () => [
  { id: 'ferie', titolo: 'Ferie', grande: '4 settimane', sotto: 'all\'anno', testo: ['Con molti anni di servizio aumentano. Dal 1° gennaio 2027 i giorni in più passano fra i permessi.'] },
  { id: 'permessi', titolo: 'Permessi', grande: '104 ore', sotto: 'all\'anno, cioè 13 giorni', testo: ['Si chiamano PAR. Puoi prenderli anche a mezze giornate.', 'Quelli non usati restano sul tuo conto per 24 mesi: non lasciarli scadere.'] },
  { id: 'malattia', titolo: 'Se ti ammali', grande: '183 giorni', sotto: 'di posto garantito, all\'inizio', testo: ['Diventano 274 dopo 3 anni e 365 dopo 6.', 'La paga è piena per i primi 122 giorni, poi l\'80%. Con più anni i giorni pieni aumentano.', 'Attenzione alle assenze brevi ripetute: dalla quarta in un anno la paga scende.'] },
  { id: 'dimissioni', titolo: 'Se vai via', grande: '10 giorni', sotto: 'il minimo, ai livelli D e C1', testo: ['Nei primi cinque anni: 10 giorni per D1, D2 e C1; un mese e mezzo per C2, C3 e B1; due mesi per B2, B3 e A1. Poi aumenta.'] },
];
const H011 = () => [
  { id: 'ferie', titolo: 'Ferie', grande: '26 giorni', sotto: 'contando anche il sabato', testo: ['Sono poco più di quattro settimane. Le feste che cadono in mezzo non si contano: allungano le ferie.'] },
  { id: 'permessi', titolo: 'Permessi', grande: '56 ore', sotto: 'all\'anno, o 72', testo: ['56 ore se l\'azienda ha fino a 15 dipendenti, 72 se ne ha di più.', 'Se sei appena entrato non ci sono ancora: ne maturi metà dopo due anni e tutte dopo quattro. È normale non vederle.'] },
  { id: 'malattia', titolo: 'Se ti ammali', grande: '180 giorni', sotto: 'di posto garantito in un anno', testo: ['Poi puoi chiedere altri 120 giorni di aspettativa, senza paga.'] },
  { id: 'dimissioni', titolo: 'Se vai via', grande: '10 giorni', sotto: 'il minimo, al 6° e 7° livello', testo: ['Nei primi cinque anni: 10 giorni al 6° e 7° livello, 15 al 4° e 5°, 20 al 2° e 3°, 45 al 1° e per i quadri.', 'Si conta dal 1° o dal 16 del mese.'] },
  { id: 'sanita', titolo: 'Assistenza sanitaria', grande: '2 €', sotto: 'al mese, il resto lo mette l\'azienda', testo: ['È il Fondo Est: rimborsa ticket, visite e altre cure. Controlla se ci sei già, poi registrati sul sito del fondo.'] },
  { id: 'famiglia', titolo: 'Se ti sposi', grande: '15 giorni', sotto: 'pagati', testo: ['Valgono se hai finito il periodo di prova.'] },
  { id: 'tutele', titolo: 'Tutele speciali', grande: '90 giorni', sotto: 'di congedo pagato', testo: ['Per chi subisce violenza di genere. Si possono usare anche a ore, in tre anni, e prolungare di altri 90.'] },
];
const H05Y = () => [
  { id: 'sanita', titolo: 'Assistenza sanitaria', grande: '12 €', sotto: 'al mese, li mette l\'azienda', testo: ['È il Fondo Est: rimborsa ticket, visite e altre cure. Vale per chi è fisso, anche part-time o apprendista. Dal 2027 i 12 € diventano 15.', 'Controlla se ci sei già, poi registrati sul sito del fondo.'] },
  { id: 'famiglia', titolo: 'Se arriva un figlio', grande: '100%', sotto: 'del netto in maternità', testo: ['Vale per i cinque mesi obbligatori.', 'I papà hanno 10 giorni di lavoro pagati per intero.'] },
  { id: 'tutele', titolo: 'Tutele speciali', grande: '90 giorni', sotto: 'di congedo pagato', testo: ['Per chi subisce violenza di genere, e si possono prolungare di altri 90.'] },
];
export const CLAUSOLE = { I192, K511, C011, H011, H05Y };
// Per chi non ha un contratto letto: quello che vale per legge.
export const PER_LEGGE = [
  { id: 'ferie', titolo: 'Ferie', grande: '4 settimane', sotto: 'all\'anno, almeno', testo: ['Lo dice la legge: nessun contratto può darne di meno. Molti ne danno di più.'] },
  { id: 'riposo', titolo: 'Riposo', grande: '11 ore', sotto: 'di fila, ogni giorno', testo: ['Fra la fine di un turno e l\'inizio di quello dopo.'] },
  { id: 'famiglia', titolo: 'Se diventi papà', grande: '10 giorni', sotto: 'pagati per intero', testo: ['Sono obbligatori, e diventano 20 con un parto gemellare.'] },
];
// Ente bilaterale delle agenzie, opuscolo 2026.
export const AGENZIA = [
  { id: 'trasporto', titolo: 'Abbonamento', grande: '180 €', sotto: 'al mese per i mezzi, al massimo', testo: ['Rimborso dell\'abbonamento extraurbano, se abiti in un Comune diverso da quello dove lavori. Fino a 1.440 € all\'anno.'] },
  { id: 'salute', titolo: 'Ticket e dentista', grande: '100%', sotto: 'dei ticket sanitari', testo: ['Servono almeno 30 giorni di lavoro in 120. Copre anche una parte del dentista, le lenti e i ricoveri.', 'Vale ancora per 120 giorni dopo la fine del contratto.'] },
  { id: 'universita', titolo: 'Se fai l\'università', grande: '240 €', sotto: 'all\'anno sulle tasse', testo: ['Servono 60 giorni di lavoro fra settembre e agosto. Ci sono altri 240 € per i libri.'] },
  { id: 'trasferirsi', titolo: 'Se ti trasferisci', grande: '3.500 €', sotto: 'una volta, al massimo', testo: ['Da 800 a 3.500 €, secondo quanto dura l\'incarico. Vale se cambi città per un nuovo incarico, ad almeno 250 km da casa.'] },
  { id: 'prestito', titolo: 'Prestito', grande: '5.000 €', sotto: 'a tasso zero, al massimo', testo: ['Senza spese di pratica. Serve un contratto che duri almeno altri 30 giorni. Resta un prestito: va restituito.'] },
  { id: 'nido', titolo: 'Asilo nido', grande: '180 €', sotto: 'al mese, fino a 3 anni', testo: ['Servono 3 mesi di lavoro negli ultimi 12.'] },
  { id: 'dopo', titolo: 'Se resti senza lavoro', grande: '1.000 €', sotto: 'lordi, una volta', testo: ['Oltre alla disoccupazione dell\'INPS. Servono 110 giorni di lavoro nell\'ultimo anno e 45 di disoccupazione.', 'Si chiede solo fra il 106° e il 173° giorno dopo l\'ultimo lavoro: segnati la data.'] },
];
