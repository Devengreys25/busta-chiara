// La lista dei permessi. Dal cedolino passa SOLO ciò che è scritto qui, con il nome scritto qui.
// Il testo originale non viene mai copiato: si tiene l'id della voce e l'importo.
// `delicata`: racconta qualcosa della persona (salute, sindacato, debiti). Non compare nella copia da condividere.
const v = (id, lato, gruppo, nome, spiega, forme, delicata = false) => ({
  id, lato, gruppo, nome, spiega, delicata,
  re: new RegExp(`^(?:${forme})(?: (?:anno |a p |a c )?20\\d\\d)?(?: no tfr)?(?: rata)?(?: \\d{1,2}(?: (?:di )?\\d{1,2})?)?$`),
});

export const VOCI = [
  v('paga', 'comp', 'lordo', 'Paga ordinaria', 'La paga per le ore o i giorni lavorati normalmente nel mese.', 'retribuzione(?: ordinaria| mensile| base| di fatto)?|stipendio(?: base| mensile)?|paga base|minimo(?: tabellare| contrattuale)?|ore ordinarie|ore lavorate|lavoro ordinario'),
  v('contingenza', 'comp', 'lordo', 'Contingenza', 'Una parte fissa della paga, nata per seguire il costo della vita. Oggi l\'importo è fermo.', 'contingenza|ind(?:ennita)? (?:di )?contingenza'),
  v('edr', 'comp', 'lordo', 'Elemento distinto o terzo elemento', 'Una piccola parte fissa della paga prevista da accordi nazionali o locali.', 'e d r|edr|elemento distinto(?: della)?(?: retribuzione)?|(?:terzo|3) elemento'),
  v('scatti', 'comp', 'lordo', 'Scatti di anzianità', 'Aumenti che arrivano con gli anni passati nella stessa azienda.', 'scatti(?: di)?(?: anzianita)?|aumenti periodici(?: di anzianita)?'),
  v('superminimo', 'comp', 'lordo', 'Superminimo', 'Quello che l\'azienda ti paga in più rispetto al minimo del contratto.', 'superminimo(?: assorbibile| non assorbibile| individuale)?|assegno ad personam'),
  v('straordinario', 'comp', 'lordo', 'Straordinario', 'Le ore lavorate oltre l\'orario, pagate di più. La maggiorazione dipende dal contratto.', 'lav str(?:aord)?(?: fino a| oltre)?(?: \\d{1,2} ore)?(?: \\d{2,3})?|(?:ore |lavoro )?straordinari[oe]?(?: diurn[oe]| feriale| festivo| notturno)?(?: al)?(?: \\d{2,3})?|supplementare|lavoro supplementare'),
  v('smart', 'comp', 'lordo', 'Lavoro da casa', 'Le ore lavorate in smart working. Valgono come quelle in sede.', 'smart working|lavoro agile|telelavoro'),
  v('maggiorazioni', 'comp', 'lordo', 'Maggiorazioni', 'Il di più per lavoro notturno, festivo, domenicale o a turni.', '(?:magg(?:iorazione)?|ind(?:ennita)?) (?:lavoro )?(?:notturn[oa]|festiv[oa]|domenicale|turno|turni)|lavoro notturno'),
  v('festivita', 'comp', 'lordo', 'Festività', 'I giorni di festa pagati, anche se non hai lavorato.', 'festivita(?: godut[ae]| retribuit[ae]| non godut[ae])?'),
  v('ferie', 'comp', 'lordo', 'Ferie', 'I giorni di ferie presi nel mese: sono pagati come giorni di lavoro.', 'ferie(?: godute| retribuite)?'),
  v('permessi', 'comp', 'lordo', 'Permessi', 'Le ore di permesso pagate.', 'permessi(?: retribuiti| goduti| rol)?|permessi p a r(?: goduti)?|permessi riduz(?:ione)? orario(?: goduti)?|rol(?: goduti| godute)?|ex festivita(?: godute)?'),
  v('tredicesima', 'comp', 'lordo', 'Tredicesima', 'La mensilità in più di fine anno. Su questa non ci sono le detrazioni mensili, quindi il netto è più basso di un mese normale.', 'tredicesima(?: mensilita)?|13(?: ?ma| ?a)?(?: mensilita)?|gratifica natalizia'),
  v('quattordicesima', 'comp', 'lordo', 'Quattordicesima', 'Una mensilità in più, di solito in estate, prevista solo da alcuni contratti.', 'quattordicesima(?: mensilita)?|14(?: ?ma| ?a)?(?: mensilita)?'),
  v('premio', 'comp', 'lordo', 'Premio', 'Un premio legato ai risultati o deciso dall\'azienda. Alcuni premi pagano meno tasse.', 'premio(?: di)?(?: risultato| produzione| produttivita| presenza)?|una tantum'),
  v('bilateralecomp', 'comp', 'lordo', 'Quota per l\'ente bilaterale', 'Pochi euro legati all\'ente gestito insieme da aziende e sindacati del settore. Qui te li danno in busta.', '(?:contr(?:ibuto)?|quota|elemento) ente bilaterale(?: azienda)?'),
  v('tfrfondo', 'comp', 'lordo', 'TFR versato al fondo pensione', 'La tua liquidazione del mese: invece di restare in azienda va nel tuo fondo pensione. Non la vedi sul conto, ma è tua.', '(?:quota )?tfr (?:a |al )?(?:f do|fondo) pensione'),
  v('indennita', 'comp', 'lordo', 'Indennità', 'Un compenso per una condizione particolare del lavoro, per esempio maneggiare denaro.', 'ind(?:ennita)? (?:di )?(?:cassa|funzione|maneggio denaro|reperibilita|disagio|presenza|mansione|vacanza contrattuale)'),
  v('mensa', 'comp', 'lordo', 'Mensa o buoni pasto', 'Il contributo per i pasti. Entro certi limiti non ci paghi tasse.', '(?:ind(?:ennita)? )?(?:di |sost(?:itutiva)? )?mensa|buoni pasto(?: elettronici)?|ticket(?: restaurant)?'),
  v('trasferta', 'comp', 'lordo', 'Trasferta e rimborsi', 'Rimborsi o compensi per lavoro fuori sede. Entro certi limiti non ci paghi tasse.', '(?:ind(?:ennita)? )?(?:di )?trasferta(?: italia| estero)?|rimborso (?:spese|chilometrico|km)|rimborsi spese(?: documentate)?|rimborso spese documentate'),
  v('assenzapagata', 'comp', 'lordo', 'Assenza pagata', 'Ore in cui non hai lavorato ma ti pagano lo stesso, per un motivo previsto da legge, contratto o azienda.', 'assenz[ae] retribuit[ae]'),
  v('malattia', 'comp', 'lordo', 'Malattia o infortunio', 'La paga dei giorni di malattia o infortunio, in parte dall\'INPS o dall\'INAIL e in parte dall\'azienda.', '(?:ind(?:enn(?:ita)?)? )?(?:di )?(?:malattia|infortunio)(?: c)?(?: inps| inail)?(?: 4 20)?|(?:integraz(?:ione)?|carenza) (?:malattia|infortunio)(?: c ditta)?|malattia (?:c|carico) ditta', true),
  v('permessi104', 'comp', 'lordo', 'Permessi legge 104', 'Permessi pagati dall\'INPS per disabilità propria o di un familiare.', '(?:permessi |permesso )?(?:l |legge |ex )?(?:l )?104(?: 92)?', true),
  v('congedo', 'comp', 'lordo', 'Maternità, paternità o congedi', 'La paga dei periodi di congedo, in tutto o in parte a carico dell\'INPS.', '(?:ind(?:ennita)? )?(?:di )?(?:maternita|paternita|allattamento)(?: inps| obbligatoria| facoltativa)?|congedo(?: parentale| matrimoniale| paternita)?|integrazione maternita', true),
  v('anf', 'comp', 'aiuti', 'Assegno per la famiglia', 'Un aiuto per i familiari a carico. Per i figli oggi c\'è l\'assegno unico, pagato dall\'INPS fuori dalla busta.', 'assegno nucleo familiare|anf|assegni familiari', true),
  v('arrcomp', 'comp', 'lordo', 'Arrotondamento', 'Pochi centesimi per arrivare a una cifra tonda. Il mese dopo si compensano.', 'arrotond(?:amento)?(?: mese)?(?: pr(?:ec(?:edente)?)?| attuale)?'),
  v('sommaesente', 'comp', 'aiuti', 'Bonus per redditi fino a 20.000 €', 'Soldi in più senza tasse, previsti dallo Stato per chi ha un reddito basso.', 'somma (?:esente|integrativa|non imponibile)(?: l 207 24| l 207 2024| l 207)?|bonus l 207(?: 24| 2024)?|indennita l 207(?: 24| 2024)?'),
  v('trattint', 'comp', 'aiuti', 'Trattamento integrativo', 'Il vecchio «bonus 100 euro». Spetta soprattutto a chi ha un reddito fino a 15.000 €.', 'trattamento integrativo(?: l 21 2020| l 21 20)?|tratt integrativo(?: l 21 2020)?'),
  v('conguagliocredito', 'comp', 'aiuti', 'Tasse restituite', 'Avevi pagato più tasse del dovuto: qui ti tornano indietro.', 'tot(?:ale)? crediti da 730|saldo cont(?:abile)? 730 da rimb(?:orsare|orso)?|conguaglio (?:irpef )?a credito|credito (?:730|irpef)|rimborso (?:730|irpef)', false),

  v('ivs', 'tratt', 'contributi', 'Contributi per la pensione', 'La tua parte di contributi INPS. L\'azienda ne versa altri, più alti, che non escono dalla tua paga.', '(?:contribut[oi]|ctr|c to|rit(?:enuta)?) (?:ivs|inps|fap|previdenziali?)(?: dipendente| c dip)?|ivs|inps|inps (?:fpld )?ivs(?: c dip)?|inps fpld(?: c dip)?'),
  v('ivs1', 'tratt', 'contributi', 'Contributo aggiuntivo 1%', 'Un 1% in più per la pensione, solo sulla parte di paga mensile più alta.', '(?:contributo|ctr) (?:ivs )?(?:aggiuntivo|agg)(?: ivs)?(?: 1)?|ivs aggiuntivo(?: 1)?'),
  v('ammortizzatori', 'tratt', 'contributi', 'Fondo cassa integrazione', 'La tua quota per il fondo che paga chi resta senza lavoro per un periodo.', '(?:contribut[oi]|ctr) (?:cigs|fis|cig|fondo integrazione salariale|fsba)|(?:contributo )?fondo integr(?:azione)? salariale(?: fis)?|cigs|fis|fsba|fsbs(?: somministr(?:azione)?)?(?: t[id])?(?: c dip)?'),
  v('irpef', 'tratt', 'irpef', 'IRPEF', 'La tassa sul reddito. È già il risultato finale: tassa piena meno le detrazioni.', '(?:ritenut[ae]|trattenut[ae]|imposta)(?: fiscal[ei])?(?: netta)?(?: irpef)?|irpef(?: netta| mese| del mese)?|irpef netta(?: mese)?'),
  v('irpefaltre', 'tratt', 'irpef', 'IRPEF su mensilità aggiuntive o arretrati', 'La tassa su tredicesima, quattordicesima o somme di anni passati.', 'irpef (?:su )?(?:13|14|tredicesima|quattordicesima|arretrati|tass(?:azione)? sep(?:arata)?|mens(?:ilita)? agg(?:iuntiv[ae])?)(?: ma| a)?'),
  v('sostitutiva', 'tratt', 'irpef', 'Imposta ridotta', 'Una tassa più bassa dell\'IRPEF, usata per esempio su premi e alcune maggiorazioni.', 'imp(?:osta)? sost(?:itutiva)?(?: premi| su premi| \\d{1,2})?'),
  v('conguagliodebito', 'tratt', 'irpef', 'Conguaglio di tasse', 'Nei mesi prima avevi pagato meno tasse del dovuto: qui recuperano la differenza.', 'conguaglio (?:irpef )?a debito|debito (?:730|irpef)|conguaglio (?:730|irpef)'),
  v('addreg', 'tratt', 'addizionali', 'Addizionale regionale', 'La tassa della tua Regione. Si paga a rate sul reddito dell\'anno prima.', '(?:rata )?add(?:izionale|le| le|iz)? reg(?:ionale)?(?: irpef)?'),
  v('addcom', 'tratt', 'addizionali', 'Addizionale comunale', 'La tassa del tuo Comune. In parte è il saldo dell\'anno prima, in parte un anticipo.', '(?:rata )?(?:acconto |saldo |acc )?add(?:izionale|le| le|iz)? com(?:unale)?(?: irpef)?(?: acconto| saldo| aggiunt(?:iva)?)?'),
  v('fondopensione', 'tratt', 'altre', 'Fondo pensione', 'La tua quota per la pensione integrativa, se hai aderito.', 'fondo pensione|previdenza (?:complementare|integrativa)|(?:contributo |ctr )?(?:fondo )?(?:fon ?te|cometa|fonchim|previmoda|priamo|perseo sirio|espero)(?: dipendente| c dip)?'),
  v('sanitaria', 'tratt', 'altre', 'Assistenza sanitaria', 'La tua quota per il fondo sanitario previsto dal contratto.', 'est contributo|(?:contributo |ctr )?(?:fondo est|metasalute|sanimoda|san arti|assistenza sanitaria(?: integrativa)?)(?: dipendente| c dip)?'),
  v('bilaterale', 'tratt', 'altre', 'Ente bilaterale', 'Una piccola quota per l\'ente gestito insieme da aziende e sindacati del settore.', '(?:contributo |ctr )?(?:ente bilaterale|ebiter|ebinter|ebna)(?: dipendente| c dip)?'),
  v('arrtratt', 'tratt', 'altre', 'Arrotondamento del mese prima', 'I centesimi dati in più il mese scorso, che ora si riprendono.', 'arrotond(?:amento)?(?: mese)?(?: pr(?:ec(?:edente)?)?)?'),
  v('assenzepagate', 'tratt', 'assenze', 'Assenze pagate (giro contabile)', 'Tolgono ferie, permessi e malattia dalla paga intera, perché sono scritti più sotto come voci a parte. Non perdi niente.', 'assenze retribuite'),
  v('assenze', 'tratt', 'altre', 'Assenze non pagate', 'Ore o giorni non lavorati e non pagati, tolti dalla paga.', '(?:assenz[ae]|permess[io]|ore) non retribuit[aeio]|aspettativa(?: non retribuita)?|ritardi'),
  v('sciopero', 'tratt', 'altre', 'Sciopero', 'Le ore di sciopero, che non vengono pagate.', '(?:ore )?sciopero', true),
  v('sindacato', 'tratt', 'altre', 'Quota sindacale', 'L\'iscrizione al sindacato, se l\'hai scelta.', '(?:quota |trattenuta |contributo |ritenuta |tessera )(?:sindacale|associativa|sindacato)(?: (?:cgil|cisl|uil|ugl|filcams|fisascat|uiltucs|fiom|fim|uilm|usb))?', true),
  v('pignoramento', 'tratt', 'altre', 'Pignoramento o assegno di mantenimento', 'Una somma che l\'azienda deve versare a qualcun altro per legge o per ordine del giudice.', 'pignoramento|(?:assegno )?(?:di )?(?:mantenimento|alimenti)', true),
  v('quinto', 'tratt', 'altre', 'Rata di un prestito', 'La rata di una cessione del quinto, di una delega o di un prestito dell\'azienda.', 'cessione(?: del)?(?: quinto| 1 5| v)?(?: stipendio)?|delega(?: di)?(?: pagamento)?|(?:rata |rimborso )?prestito(?: aziendale)?', true),
  v('acconto', 'tratt', 'altre', 'Acconto già ricevuto', 'Soldi che ti avevano già dato prima: qui li scalano.', '(?:recupero )?(?:acconto|anticipo)(?: retribuzione| stipendio)?|acconti'),
  v('mensatratt', 'tratt', 'altre', 'Mensa o buoni pasto', 'La tua quota per i pasti.', '(?:trattenuta |trattenute |ritenuta )(?:mensa|pasti|buoni pasto|ticket)(?: mc)?'),
];
export const PER_ID = Object.fromEntries(VOCI.map(x => [x.id, x]));

// Le caselle dei totali e delle tasse.
export const CAMPI = [
  ['totComp', 'Totale guadagnato (competenze)', 'tot(?:ale)? (?:competenze|spettanze|lordo)'],
  ['totTratt', 'Totale tolto (trattenute)', 'tot(?:ale)? (?:trattenute|ritenute)'],
  ['netto', 'Netto in busta', '(?:tot(?:ale)? )?netto (?:in busta|a pagare|da pagare|del mese|busta|mese)'],
  ['impPrev', 'Imponibile INPS', 'imp(?:onibile)? (?:inps|prev(?:idenziale)?|contributivo|contr)(?: arrot)?(?: mese)?'],
  ['impFisc', 'Imponibile fiscale', 'imp(?:onibile)? (?:fiscale|irpef|fisc)(?: mese)?|emolumenti correnti'],
  ['irpefLorda', 'IRPEF lorda', '(?:irpef|imposta) lorda(?: mese)?'],
  ['detrLav', 'Detrazione lavoro dipendente', 'detr(?:az(?:ion[ei])?)? (?:per )?(?:lav(?:oro)?(?: dip(?:endente)?)?|produzione reddito)'],
  ['ultDetr', 'Ulteriore detrazione (cuneo)', '(?:ulter(?:iore)?|ult) detr(?:az(?:ione)?)?(?: l 207 24| l 207 2024| l 207| cuneo)?'],
  ['detrFam', 'Detrazioni per familiari', 'detr(?:az(?:ioni)?)? (?:per )?(?:familiari|fam|carichi (?:di )?famiglia)(?: a carico)?'],
  ['irpefNetta', 'IRPEF netta', '(?:irpef|imposta) netta(?: mese)?'],
].map(([id, nome, f]) => ({ id, nome, re: new RegExp(`^(?:${f})$`) }));

// Caselle che servono ai conti ma che non si mostrano da sole.
export const MINORI = [
  ['fam1', 'detr(?:az(?:ioni)?)? (?:per )?coniuge(?: a carico)?'], ['fam2', 'detr(?:az(?:ioni)?)? (?:per )?figli(?: a carico)?'], ['fam3', 'detr(?:az(?:ioni)?)? (?:per )?altri fam(?:iliari)?(?: a carico)?'],
  ['anf', 'importo assegno'], ['irpefSost', 'irpef imp sost'], ['finora', 'progr(?:essivo)? imp(?:on(?:ibile)?)? (?:fiscale|irpef)'], ['soloNetto', 'netto'],
].map(([id, f]) => ({ id, re: new RegExp(`^(?:${f})$`) }));

// Quello che si accumula: ore o giorni di ferie e permessi.
export const RATEI = [
  ['ferie', /^ferie$/, 'Ferie', 'Giorni di riposo pagati. Vanno usati: di norma non puoi fartele pagare finché lavori lì.'],
  ['exfest', /^ex ?fes(?:t|tivita)?$/, 'Ex festività', 'Permessi nati al posto di vecchie feste cancellate dal calendario. Sono ore tue, come gli altri permessi.'],
  ['rol', /^r ?o ?l$/, 'ROL', 'Riduzione dell\'orario di lavoro: ore di permesso pagate, in più rispetto alle ferie.'],
  ['bancaore', /^ban(?:ca)? ?or(?:e)?$/, 'Banca ore', 'Ore lavorate in più che puoi recuperare come riposo.'],
].map(([id, re, nome, spiega]) => ({ id, re, nome, spiega }));

export const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
// Un mese già finito: quei soldi «ti sono arrivati», non «ti arrivano».
export const giaPassato = ({ mese, anno }, oggi = new Date()) => !!(mese && anno) && anno * 12 + mese < oggi.getFullYear() * 12 + oggi.getMonth() + 1;

export const norma = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const riconosci = testo => { const n = norma(testo); return VOCI.filter(x => x.re.test(n)); };
