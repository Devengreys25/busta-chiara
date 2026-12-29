// «Perché ho proprio questo contratto?» Testi nostri; regole e fonti in vault/Regole/Scelta-del-contratto.md.
// Cosa fa, di mestiere, l'azienda che usa quel contratto. Serve a riconoscersi, non a dire se è quello giusto.
export const SETTORE = {
  H011: 'negozi, uffici e servizi alle aziende', I192: 'chi gestisce autostrade e trafori', C011: 'fabbriche e aziende che lavorano metalli, macchine, elettronica o informatica', C018: 'piccole e medie aziende metalmeccaniche', C030: 'officine e laboratori artigiani',
  H05Y: 'bar, ristoranti e mense', H052: 'alberghi e campeggi', I100: 'trasporti, magazzini e corrieri', T151: 'cooperative che fanno assistenza, educazione e inserimento al lavoro', K511: 'imprese di pulizia e servizi per edifici', H442: 'studi di avvocati, commercialisti, medici e altri professionisti',
  E012: 'fabbriche di cibo e bevande', H008: 'supermercati e grandi catene', H501: 'colf, badanti e baby-sitter', F012: 'imprese edili e cooperative di costruzioni', F015: 'imprese edili artigiane e piccole', J241: 'banche', B011: 'aziende chimiche e farmaceutiche', B371: 'aziende che lavorano gomma e plastica',
  D014: 'aziende di tessuti e vestiti', H515: 'parrucchieri e centri estetici', HV17: 'istituti di vigilanza e servizi di sicurezza', H121: 'farmacie private',
};
export const PERCHE_TIPO = {
  termine: 'L\'azienda può metterti a termine fino a 12 mesi senza spiegare perché. Oltre, e fino a 24, deve scrivere un motivo fra quelli ammessi. Se manca, il contratto può diventare fisso.',
  apprendista: 'Si usa per insegnarti un mestiere: di solito dai 18 ai 29 anni. In cambio di una paga che può partire più bassa, l\'azienda deve formarti davvero. Chiedi il piano formativo: deve esserci scritto cosa impari.',
  agenzia: 'L\'azienda dove lavori ha chiesto una persona all\'agenzia, e l\'agenzia ha assunto te. Per questo hai due contratti di riferimento.',
  parttime: 'Le ore si decidono insieme, per iscritto. Il contratto collettivo è lo stesso dei colleghi a tempo pieno.',
  stage: 'Non è un\'assunzione: serve a imparare, con un progetto e un tutor. Se fai lo stesso lavoro degli altri, con gli stessi orari, chiedi spiegazioni.',
};
// I passi, in ordine: chi decide, su cosa, e cosa dipende da te.
export function passi({ ccnl, nome, agenzia, soloAgenzia }) {
  const settore = SETTORE[ccnl];
  if (agenzia) return [
    ['Ti assume l\'agenzia', 'Il tuo datore di lavoro sulla carta è lei. Ha un contratto suo, quello delle agenzie per il lavoro, che regola cose come la formazione e gli aiuti di Ebitemp.'],
    ['Lavori da un\'altra parte', soloAgenzia || !nome ? 'L\'azienda dove vai ogni giorno ha il suo contratto. Sulla busta può esserci il codice, vicino alla parola «utilizzatrice».' : `L'azienda dove vai applica ${nome}.${settore ? ` È il contratto di ${settore}.` : ''}`],
    ['La paga segue l\'azienda', 'La legge dice che non puoi essere trattato peggio dei colleghi assunti lì, a parità di lavoro. Per questo minimo, livello e orari vengono dal contratto dell\'azienda, non da quello dell\'agenzia.'],
  ];
  return [
    ['Conta cosa fa l\'azienda', `${settore ? `Il tuo è il contratto di ${settore}. ` : ''}Non conta il tuo mestiere: chi fa i conti in una ditta di trasporti ha il contratto dei trasporti, non quello degli uffici.`],
    ['Lo sceglie l\'azienda', 'Se è iscritta a un\'associazione di imprese, segue il contratto che quell\'associazione ha firmato per la sua attività. Se non è iscritta ha più libertà di scelta. Deve comunque dirti qual è.'],
    ['Tu lo accetti firmando', 'Non si può cambiare da soli. Quello che dipende dal tuo lavoro è il livello: lì sì che puoi chiedere.'],
  ];
}
export const DOMANDA_CONTRATTO = 'Buongiorno, vorrei capire perché al mio rapporto di lavoro si applica questo contratto collettivo. Qual è l\'attività dell\'azienda a cui fa riferimento? Grazie.';
