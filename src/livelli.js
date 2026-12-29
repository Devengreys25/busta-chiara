// Chi sta su ogni gradino del contratto, con parole nostre. Fonti e date in vault/Regole/Livelli.md.
// [cosa fa, esempi]. Gli esempi sono pochi e indicativi: l'elenco vero è nel contratto.
const COMMERCIO = {
  Q: ['Dirige funzioni importanti, con ampia autonomia.', ''], 1: ['Guida un servizio, un ufficio o un negozio.', 'capo ufficio, gestore di negozio, product manager'],
  2: ['Lavora in autonomia o coordina altre persone.', 'capo reparto, contabile di concetto, segretario di direzione'], 3: ['Ha esperienza e conoscenze tecniche particolari.', 'commesso specializzato provetto, vetrinista, disegnatore tecnico'],
  4: ['Vende, o fa lavori che chiedono una competenza precisa.', 'commesso, cassiere, magazziniere, estetista'], 5: ['Fa lavori qualificati con conoscenze normali.', 'aiuto commesso, addetto al contact center, archivista'],
  6: ['Fa lavori per cui basta un po\' di pratica.', 'fattorino, imballatore, custode'], 7: ['Si occupa di pulizie e lavori simili.', 'addetto alle pulizie, garzone'],
};
export const LIVELLI = {
  I192: {
    A: ['Risponde di obiettivi e risultati dell\'azienda e decide su problemi molto complessi. Qui ci sono anche i quadri.', ''], A1: ['Coordina intere unità, o ha competenze tecniche molto alte.', ''],
    'B plus': ['Come B, con una paga un po\' più alta per alcune figure.', ''], B: ['Ha conoscenze professionali elevate o coordina persone, e incide sui risultati della sua unità.', ''],
    'B1 plus': ['Come B1, con una paga un po\' più alta per alcune figure.', ''], B1: ['Usa conoscenze tecniche o specialistiche su lavori di media complessità, con una responsabilità precisa e limitata.', ''],
    'C plus': ['Come C, con una paga un po\' più alta per alcune figure.', ''], C: ['Fa lavori che chiedono corsi ed esperienza, seguendo procedure già stabilite.', ''],
    C1: ['Esegue compiti standard, con istruzioni precise e anche con attrezzature.', ''], D: ['Fa lavori semplici e manuali.', ''],
  },
  H011: COMMERCIO, H008: { ...COMMERCIO, OV1: ['È un venditore che visita i clienti, con più esperienza.', ''], OV2: ['È un venditore che visita i clienti.', ''] },
  C011: {
    A1: ['Dirige servizi o unità grandi, con ampia autonomia. È il livello dei quadri.', ''], B3: ['Come B2, ma con competenze rare e problemi complessi da innovare.', ''], B2: ['Dirige un\'unità o un progetto e ne risponde.', ''], B1: ['Fa un lavoro molto tecnico, con ampia autonomia, e può guidare un gruppo.', ''],
    C3: ['Risponde dei risultati e guida squadre. Qui entrano anche gli impiegati laureati che fanno il lavoro per cui hanno studiato.', ''], C2: ['Fa lavori complessi e di precisione, legge disegni e schemi.', ''], C1: ['Sa fare più lavori della sua area e capire i guasti.', ''], D2: ['Fa i lavori ordinari della sua area, con poca autonomia.', ''], D1: ['Fa attività di base seguendo le istruzioni.', ''],
  },
  C030: {
    1: ['Coordina la produzione o progetta, con direttive solo generali.', 'progettista di complessi, ricercatore'], 2: ['Dirige l\'amministrazione o ha una preparazione particolare.', 'direttore amministrativo, contabile diplomato o laureato'], '2bis': ['Coordina e controlla attività tecniche.', 'tecnico di laboratorio, disegnatore progettista'],
    3: ['È più di uno specializzato: guida e controlla le lavorazioni.', 'programmatore CN, collaudatore, saldatore di lavori difficili'], 4: ['È un operaio specializzato: lavora a regola d\'arte e legge il disegno.', 'addetto a macchine con programmazione'], 5: ['È un operaio qualificato, su lavori di difficoltà normale.', 'riparatore su apparecchi di serie, impiegato esecutivo'], 6: ['È il livello d\'ingresso: basta poca pratica.', 'aiuto montatore, saldatore a macchina'],
  },
  H05Y: {
    A: ['Dirige strutture complesse.', 'direttore, capo area'], B: ['Affianca chi dirige e risponde di una funzione.', 'vice direttore, responsabile area mense'], 1: ['Guida un servizio.', 'capo servizio catering, responsabile qualità'], 2: ['Guida la cucina, la sala o il bar.', 'capo cuoco, primo maître, capo barista'], 3: ['È lo specialista, spesso da solo nel suo ruolo.', 'cuoco unico, sommelier, barman unico'],
    4: ['Ha un mestiere pieno e lavora in autonomia.', 'cuoco, pizzaiolo, cameriere di ristorante, barman'], 5: ['Fa un lavoro qualificato.', 'barista, cameriere di bar, cassiere, banconiere'], '6S': ['È un commis con anni di esperienza.', 'commis esperto, addetto mensa con almeno 15 mesi'], 6: ['Aiuta in cucina, in sala o al bar.', 'commis, guardarobiere, addetto alle consegne'], 7: ['Si occupa di fatica e pulizia.', 'lavaggio, pulizia di sala e cucina'],
  },
  T151: {
    F2: ['Dirige l\'azienda o un\'area strategica.', 'direttore aziendale'], F1: ['Risponde di un\'area.', 'responsabile di area, psicologo con 5 anni di esperienza nel settore'], E2: ['Coordina servizi complessi.', 'coordinatore, psicologo, pedagogista, medico'], E1: ['Coordina un ufficio o servizi semplici.', 'capo ufficio, coordinatore di unità'],
    D3: ['Coordina altri educatori.', 'educatore coordinatore'], D2: ['Fa una professione con un titolo di studio preciso.', 'educatore con titolo, infermiere, assistente sociale, fisioterapista'], D1: ['Fa lavori di concetto o educativi.', 'educatore senza titolo, animatore con titolo, mediatore culturale'],
    C3: ['Guida una piccola squadra.', 'capo squadra, capo cuoco'], C2: ['È il livello degli OSS.', 'operatore socio-sanitario'], C1: ['Ha un mestiere specializzato.', 'cuoco, autista soccorritore, impiegato d\'ordine'], B1: ['Fa un lavoro qualificato.', 'aiuto cuoco, giardiniere, addetto alla segreteria'], A2: ['Fa lavori generici con qualche attrezzo.', 'centralinista, addetto alla cucina, bagnino'], A1: ['Fa lavori semplici.', 'pulizie, custodia, ausiliario'],
  },
  I100: {
    Q: ['Dirige funzioni molto importanti e decide.', ''], 1: ['Guida una filiale o un reparto.', 'responsabile di filiale, capo contabile'], 2: ['Lavora in autonomia o guida un ufficio.', 'capo ufficio, contabile autonomo'], '3S': ['È uno specialista tecnico.', 'gruista su mezzi pesanti, tecnico specializzato'], 3: ['Ha competenze precise.', 'carrellista su mezzi grandi, magazziniere con sistemi informatici'],
    4: ['Fa più lavori diversi in magazzino.', 'mulettista, addetto alla preparazione ordini'], '4J': ['Fa movimentazione che chiede una capacità tecnica.', ''], 5: ['Fa lavori di magazzino.', 'magazziniere, carico e scarico con transpallet'], 6: ['Fa lavori manuali semplici.', 'carico e scarico a mano, pulizie'],
    ...Object.fromEntries(['C3', 'B3', 'A3'].map(l => [l, ['È un autista con patente C ed E. La lettera cambia con il tipo di viaggi e abilitazioni.', '']])), ...Object.fromEntries(['F2', 'E2', 'D2'].map(l => [l, ['È un autista con patente C. La lettera cambia con il tipo di viaggi e abilitazioni.', '']])), ...Object.fromEntries(['H1', 'G1'].map(l => [l, ['È un autista con patente B, per consegne e corrieri.', '']])),
  },
  K511: {
    Q: ['Dirige servizi fondamentali, con lunga esperienza.', ''], 7: ['Dirige e risponde dei risultati.', 'impiegato direttivo'], 6: ['Fa lavori di concetto complessi o coordina servizi.', 'coordinatore, contabile, ispettore'], 5: ['Coordina squadre o fa più mestieri.', 'supervisore, manutentore polivalente'], 4: ['Ha conoscenze specialistiche.', 'caposquadra, magazziniere, autista con patente C'], 3: ['È qualificato per lavori di media difficoltà.', 'pulitore con macchine industriali o piattaforme'], 2: ['Fa lavori per cui basta un po\' di pratica.', 'addetto alle pulizie, portiere, fattorino'], 1: ['Fa lavori manuali semplici. Chi è assunto per il 2° ci resta i primi 9 mesi.', 'guardiano, manovale'],
  },
  H442: {
    Q: ['Dirige, con autonomia e responsabilità su persone e soldi.', ''], 1: ['Dirige un settore o un progetto dello studio.', 'responsabile amministrativo'], 2: ['Lavora con molta autonomia e coordina.', 'office manager, chi redige i bilanci'], '3S': ['Gestisce da solo procedure complesse.', 'addetto paghe, contabile che chiude i conti'], 3: ['Fa lavori di concetto.', 'segretario di concetto, assistente di direzione'], '4S': ['Ha più esperienza del 4° nello stesso lavoro.', 'assistente alla poltrona dopo 24 mesi'], 4: ['Fa lavori d\'ordine con conoscenze adeguate.', 'segretario, centralinista, assistente alla poltrona'], 5: ['Fa solo lavori di aiuto.', ''],
  },
  E012: {
    '1S': ['È il livello dei quadri.', ''], 1: ['È un impiegato che dirige.', ''], 2: ['Fa lavori di concetto e controlla o coordina.', 'impiegato di concetto, venditore'], '3A': ['È uno specializzato con più autonomia.', 'operaio specializzato, impiegato d\'ordine'], 3: ['È uno specializzato.', 'operaio specializzato, impiegato d\'ordine'], 4: ['È un operaio qualificato.', ''], 5: ['Fa lavori per cui basta un po\' di pratica.', ''], 6: ['Fa lavori manuali semplici.', ''],
  },
};
// Dopo quanto un lavoro di livello superiore diventa tuo per sempre. Se non c'è, vale la regola generale dei sei mesi.
export const PASSAGGIO = {
  I192: 'Nel tuo contratto: sei mesi di fila, oppure 180 giorni anche staccati in un anno.', C030: 'Nel tuo contratto: tre mesi di fila, oppure sei mesi in tutto nell\'arco di tre anni.', I100: 'Nel tuo contratto: tre mesi.',
};
export const QUALIFICA = {
  impiegato: 'Vuol dire che il tuo lavoro è soprattutto d\'ufficio, tecnico o di organizzazione.',
  operaio: 'Vuol dire che il tuo lavoro è soprattutto manuale o pratico, anche se molto specializzato.',
  apprendista: 'Vuol dire che lavori e intanto ti formi: paghi meno contributi e la paga può partire più bassa.',
};
