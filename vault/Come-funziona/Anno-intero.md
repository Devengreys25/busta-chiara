# Tutto l'anno

Con tre o più buste aperte insieme si apre `src/pagina-anno.js`. I conti stanno in `src/anno-intero.js`.

1. Si tengono gli ultimi 12 mesi, uno per mese. Se in mezzo ne manca qualcuno, si dice quale: il totale vale solo per quelli aperti.
2. La pizza somma le righe di tutte le buste e usa lo stesso taglio del mese singolo (`ogniCento`).
3. I [controlli](Controlli.md) girano su ogni busta. La stessa domanda in più mesi si fa **una volta sola**, con i numeri dell'ultimo mese e l'elenco degli altri.
4. C'è un controllo in più, che un foglio solo non può fare: la paga fissa che scende da un mese all'altro, a parità di contratto.
5. La lettera non contiene nomi né azienda, e non dice mai che c'è un errore.

Da qui si va al confronto degli ultimi due mesi, al singolo mese e al conguaglio con le buste già caricate.
