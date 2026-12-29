# Una lista dei permessi, non una lista di cose da nascondere

**Quando:** dicembre 2026

## Il problema
Un cedolino contiene nome, codice fiscale, IBAN, azienda, malattie, sindacato, debiti. Ogni programma lo impagina a modo suo.

## Cosa abbiamo scelto
Passa solo ciò che è in `src/voci.js`. Se il programma non capisce, il testo resta fuori: l'errore va dalla parte sicura.

## Cosa abbiamo scartato
- **Riconoscere i dati sensibili**: basta un cognome raro per sbagliare, e chi sbaglia non se ne accorge.
- **Rettangoli neri sul PDF**: spesso il testo sotto si può ancora copiare.
- **Mostrare il testo delle voci sconosciute**: potrebbe contenere un nome. Mostriamo l'importo e la persona la cerca sul foglio.

## Il prezzo
Più voci «che non conosco». Si riduce [allungando la lista](../Guide/Aggiungere-una-voce.md), mai allentando la regola.
