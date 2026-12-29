# La lettura

Un PDF non ha tabelle: ha parole con una posizione. `src/lettura.js` le ricostruisce.

1. **Righe**: pezzi alla stessa altezza, con 3 punti di tolleranza.
2. **Celle**: pezzi vicini si uniscono. Due importi vicini mai: sono due colonne.
3. **Tabella**: comincia dove una riga contiene sia competenze sia trattenute (o spettanze e ritenute). Ogni importo va alla colonna più vicina.
4. **Caselle**: il numero è subito a destra dell'etichetta, oppure subito sotto.
5. La tabella finisce alla prima casella, o a fine pagina.

Una riga con un importo ma con un testo sconosciuto resta: `id` vuoto, importo salvo. Così le somme tornano e la persona può dire cos'è, scegliendo da un elenco.

«Netto» da solo **non** è un'etichetta: è anche un cognome.
