# Dove vanno tasse e contributi

Raccolto il 29 dicembre 2026. Nel codice: `src/destinazioni.js`. Pagine: `src/pagina-destinazioni.js`.

| Dato | Valore | Fonte | Letto come |
|---|---|---|---|
| Come lo Stato spende le imposte, 2024 | 12 voci, da previdenza 20,3% a cultura 2,0% | Agenzia delle Entrate, prospetto «Destinazione delle imposte» nella precompilata | riportato per intero da [Robin](https://www.robinreport.it/it/robin-report/analisi-fiscale-2024-istruzione-sanita-e-welfare-sotto-pressione-mentre-aumentano-le) |
| Prospetto 2026, incompleto | previdenza poco più del 20%, sanità 18,06%, istruzione 10,96%, interessi 8,37% | stesso prospetto | [Il Sole 24 Ore](https://www.ilsole24ore.com/art/dove-finiscono-nostre-tasse-l-indicazione-specchietto-modello-730-AID2K0XD), [Business Online](https://www.businessonline.it/news/a-cosa-servono-e-cosa-pagano-le-tasse-che-versiamo-nuovo-specchietto-e-voci-nel-730-2026_n85160.html) |
| Prestazioni INPS 2025 | 425,6 miliardi, di cui 325,1 di pensioni | [INPS, rendiconto 2025, sintesi](https://www.inps.it/content/dam/inps-site/pdf/datiebilanci/bilanci-e-rendiconti/rendicontigenerali/documents/2025/Consuntivo_2025_Sintesi.pdf) | diretto |
| Entrate INPS 2025 | 294 miliardi di contributi, 165 dallo Stato | stesso rendiconto | anche [Milano Finanza](https://www.milanofinanza.it/news/inps-spesa-per-le-pensioni-in-aumento-dell-1-4-oltre-325-miliardi-di-euro-202606301620151384) |
| Contributi per la pensione | 33%: 9,19% lavoratore, 23,81% azienda | INPS | [Money.it](https://www.money.it/contributi-previdenziali-pensione-cosa-sono-quanti-servono-quando-si-maturano) |
| Coefficiente a 67 anni, 2027-2028 | 5,514% (era 5,608%) | decreto direttoriale 16 ottobre 2026 | [Escap](https://www.escap.it/approfondimenti/coefficienti-trasformazione-pensione-2027-2028) |

## Scelte
- L'IRPEF non ha una destinazione propria: lo diciamo in pagina. Le percentuali dividono la tassa come lo Stato divide la spesa.
- «Case e territorio» al 10,7% nel 2024 è fuori scala: che dipenda dai bonus edilizi è una nostra ipotesi, e la pagina dice «probabilmente».
- Il conto della pensione usa l'imponibile INPS del mese. Non rivaluta il credito e non prevede i coefficienti futuri.
- Il 9,19% va solo alla pensione. Fino alla 0.18 la fetta diceva anche «malattia, disoccupazione»: era impreciso.

## Da confermare sulla fonte ufficiale
- [ ] Il prospetto 2026 completo, da una precompilata vera (solo le percentuali).
- [ ] Il 33% di computo per gli apprendisti, su una circolare INPS.
