# Aggiungere un contratto

1. Cerca i minimi in **due fonti indipendenti**. Se non coincidono, non metterli: scrivi il dubbio in [Contratti](../Regole/Contratti.md).
2. Aggiungi una voce in `src/tabelle.js`: livelli dal più alto, una riga per decorrenza, mensilità, divisore, scatti.
3. Un importo che non hai va lasciato fuori, o a zero. L'app dirà che non lo sa.
4. Se un aumento è previsto ma non hai le cifre, metti la data in `incerto`: da quel giorno l'app avvisa.
5. Collega la tabella al codice CNEL in `src/contratti.js`.
6. In `prove/tabelle.test.js` aggiungi un valore letto dalla seconda fonte.

## Perché non tutti
I contratti nazionali sono più di mille. Per questo c'è «Un altro: scrivo io i numeri»: con minimo, scatti e mensilità funziona tutto, e i numeri non lasciano il telefono.
