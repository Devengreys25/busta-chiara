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
