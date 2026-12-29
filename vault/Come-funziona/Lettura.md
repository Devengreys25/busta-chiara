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
