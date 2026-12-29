# Le misure

## 29 dicembre 2026, cedolini inventati
Fatte con `npm test` e `prove/pagina.py`.

| Misura | Risultato |
|---|---|
| Cedolini letti con tutti i numeri giusti | 19 su 19 |
| Errori messi apposta e trovati | 8 su 8 |
| Falsi allarmi | 0 |
| Dati personali usciti | 0 |
| Fogli a caso con testo uscito | 0 su 20.000 |

**Quanto valgono:** poco sulla lettura. I cedolini li abbiamo fatti noi, con impaginazioni che il programma conosce (due imitano [moduli veri](../Come-funziona/Moduli.md), guardati e ridisegnati), e i conti usano le stesse formule dei controlli. Dicono che il codice fa quello che volevamo, **non** che legga i cedolini veri. La censura invece vale per costruzione: il testo non viene copiato.

## Da misurare
Quanti cedolini veri si leggono. Senza raccoglierli: ognuno prova il suo e dice solo sì o no, il programma paghe e quante voci non riconosciute.
