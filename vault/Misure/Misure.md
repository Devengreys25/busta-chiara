# Le misure

## 29 dicembre 2026, cedolini inventati
Fatte con `npm test` e `prove/pagina.py`.

| Misura | Risultato |
|---|---|
| Cedolini letti con tutti i numeri giusti | 23 su 23 |
| Errori messi apposta e trovati | 9 su 9 |
| Falsi allarmi | 0 |
| Dati personali usciti | 0 |
| Fogli a caso con testo uscito | 0 su 20.000 |

**Quanto valgono:** poco sulla lettura. I cedolini li abbiamo fatti noi, con impaginazioni che il programma conosce (due imitano [moduli veri](../Come-funziona/Moduli.md), guardati e ridisegnati), e i conti usano le stesse formule dei controlli. Dicono che il codice fa quello che volevamo, **non** che legga i cedolini veri. La censura invece vale per costruzione: il testo non viene copiato.

## Da misurare
Quanti cedolini veri si leggono. Senza raccoglierli: ognuno prova il suo e dice solo sì o no, il programma paghe e quante voci non riconosciute.

## Impaginazioni mai viste, 29 dicembre 2026
600 buste inventate con impaginazione a caso, stesso seme per le due versioni.

| | 0.31 | 0.32 |
|---|---|---|
| I tre totali giusti | 6,5% | 100% |
| Righe capite | 13,7% | 99% |
| Imponibili, IRPEF lorda e detrazione | 15,7% | 100% |

I moduli già conosciuti danno gli stessi numeri di prima. Il generatore l'abbiamo scritto noi, quindi sulle buste vere ci si aspetta meno.
