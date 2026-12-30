# La lettura

Un PDF non ha tabelle: ha parole con una posizione. `src/lettura.js` le ricostruisce.

1. **Righe**: pezzi alla stessa altezza, con una tolleranza che dipende dal modulo: ne proviamo tre e vince quella in cui i conti tornano.
2. **Celle**: pezzi vicini si uniscono. Due importi vicini mai: sono due colonne.
3. **Tabella**: comincia dove una riga contiene sia competenze sia trattenute (o spettanze e ritenute). Ogni importo va alla colonna più vicina.
4. **Caselle**: il numero è subito a destra dell'etichetta, oppure subito sotto e prima della casella accanto.
5. La tabella finisce al primo totale, al primo riquadro con altro titolo o a fine pagina.
6. Contributi, IRPEF e assegni scritti solo in un riquadro diventano righe, **soltanto se così il totale torna**.

Perché serve tutto questo: [i moduli visti](Moduli.md).

Se accanto alla voce c'è altro testo si toglie da sinistra, una cella intera alla volta. Quello che resta deve sempre corrispondere per intero.

Una riga con un importo ma con un testo sconosciuto resta: `id` vuoto, importo salvo. Così le somme tornano e la persona può dire cos'è, scegliendo da un elenco.

«Netto» da solo **non** è un'etichetta: è anche un cognome.

## Quando il modulo non l'abbiamo mai visto
Dalla 0.32 la lettura ha un secondo tentativo, dopo quello preciso.
- **Parole ridotte a una forma sola:** «Contr.», «CTR» e «contributi» diventano la stessa parola, poi bastano le parole chiave. Una riga passa solo se è fatta quasi tutta di parole da busta paga: un nome in mezzo la fa restare coperta. In `src/voci.js`.
- **I totali li decidono i conti:** fra i numeri vicini alle etichette si scelgono quelli per cui guadagnato meno tolto fa netto. Se righe e totali vanno già d'accordo e il netto no, non si cerca un altro numero: è una cosa da chiedere.
- **Numeri ricavati:** se un totale non è scritto dove lo cerchiamo si calcola dalle righe, si segna in `dedotti` e la pagina lo dice.
- **Tabelle senza titoli:** le colonne si trovano dagli importi allineati, e valgono solo se le somme fanno i totali scritti.
- **Due copie nello stesso file, subtotali, fogli girati, punto e virgola scambiati:** gestiti.

`prove/impaginazioni.test.js` combina a caso nomi, colonne e posizioni su 600 buste inventate e misura quanto si capisce. Non sono moduli veri: dice che la lettura è elastica, non che un certo programma funziona.

## I dati che contano
Dalla 0.35 nove dati vengono prima degli altri, perché da lì partono tutti i conti: mese, netto, lordo, contributi, tasse, contratto, livello, paga fissa, ferie rimaste. Stanno in `src/essenziali.js`.

1. **Si leggono**, in più modi possibili. Il contratto anche dal nome (`src/nomi-contratti.js`), ferie e permessi da tre tipi di tabella (`src/ratei.js`).
2. **Si ricavano**, se il foglio dà i pezzi e non il totale. La pagina dice «ricavata dalle righe».
3. **Si chiedono**, con una riga da toccare. Quello che scrivi entra nello stesso posto di quello letto, e spariscono tutti e due quando chiudi la pagina.

Un contratto trovato dal nome va sempre confermato: molti nomi si somigliano. Un contatore delle ferie i cui numeri non tornano fra loro non si mostra: si chiede.

`prove/essenziali.test.js` li misura su 500 buste inventate. Le ha scritte chi ha scritto la lettura: dicono che le forme previste funzionano, non quante ne esistono.

## Un anno intero, da una busta vera
Provata il 30 dicembre 2026 su dodici mesi di uno stesso cedolino (non conservato). Cosa ha insegnato:

- **IRPEF, imposta ridotta e conguaglio** possono stare solo nei riquadri in fondo. `completa` li aggiunge insieme, e solo se il totale delle trattenute torna.
- **L'1% in più per la pensione** può comparire fra le competenze a dicembre: è una restituzione, e abbassa le trattenute (`ivs1meno`).
- **Il codice del contratto può mancare** in alcuni mesi. Aprendone più insieme si prende dagli altri, se dicono tutti lo stesso e il livello esiste in quel contratto.
- **Detrazioni più basse del previsto**: di solito l'azienda conta un reddito più alto. Se la differenza sta entro il 15% non si propone più una domanda, si spiega.
- **Conguaglio**: i mesi che mancano si stimano con gli ultimi mesi normali, senza premi né mensilità in più.
