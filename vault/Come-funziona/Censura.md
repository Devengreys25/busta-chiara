# La censura

**Non cerchiamo cosa nascondere. Decidiamo cosa lasciar passare.** Il perché: [la decisione](../Decisioni/Lista-dei-permessi.md).

## Cosa passa
Da `src/lettura.js` escono solo:
- l'**id** di una voce scritta in `src/voci.js` (mai il testo del cedolino);
- **numeri** scritti come importi, nelle colonne o nelle caselle giuste;
- **mese e anno**;
- il **codice del contratto**, solo se è fra quelli in `src/contratti.js`;
- **conteggi** di quanto è rimasto fuori.

L'etichetta deve corrispondere **per intero**. «Premio» passa, «Premio al sig. Rossi» no.

## La copia da condividere
Tolta dalla pagina nella 0.23, in attesa di ripensarla. Le regole restano valide se torna.

`src/copia.js` riceve solo i gruppi di spesa e ne usa le percentuali intere. Le voci delicate (malattia, 104, sindacato, pignoramenti, prestiti) finiscono in «Altre trattenute» o nella paga.

## Le connessioni
`scripts/costruisci.mjs` mette nella pagina una Content-Security-Policy che vieta connessioni, immagini esterne e invio di moduli. Gli script passano solo se hanno l'impronta giusta.

## Cosa NON garantisce
- Il **PDF originale** resta sul telefono così com'è: non lo cancelliamo.
- Lo **schermo** mostra gli importi veri. Uno screenshot della pagina non è la copia da condividere.
- Un'**estensione del browser** o un telefono compromesso vedono quello che vede la persona.
- La policy blocca le connessioni, non un link che la persona tocca (le fonti di legge). Quei link non portano dati.
- Codice fiscale e IBAN si contano solo per dirlo alla persona. Se il conteggio sbaglia, non esce niente lo stesso.
- Chi ospita la pagina vede che qualcuno l'ha aperta, come per ogni sito. Non vede il cedolino.
