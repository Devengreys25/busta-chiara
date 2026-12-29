# Le prove

| Prova | Cosa controlla |
|---|---|
| `prove/cedolini.test.js` | 23 cedolini inventati: numeri letti giusti, errori trovati, nessun falso allarme |
| `prove/censura.test.js` | 20.000 fogli a caso: escono solo id della lista e numeri |
| `prove/confronta.test.js` | il confronto: ore, tariffa e somma esatta su tutte le coppie |
| `prove/posizione.test.js` | il confronto con gli altri: fasce, part-time, conti a mano |
| `prove/stipendio.test.js` | la RAL dalla busta e i prossimi anni |
| `prove/pizza.test.js` | le fette sono larghe quanto le percentuali |
| `prove/tabelle.test.js` | ogni tabella è completa, sale nel tempo e coincide con i valori delle fonti |
| `prove/strumenti.test.js` | i sei strumenti contati a mano |
| `prove/partita-iva.test.js` | forfettario e ordinario contati a mano, il pareggio a ogni reddito |
| `prove/semplice.test.js` | il foglio semplice: le righe fanno i totali, voci personali, PDF |
| `prove/simula.test.js` | il simulatore: somme, scatti, livelli, date |
| `prove/pagina.py` | la pagina in un browser vero, senza rete, chiara e scura; poi prova a collegarsi e deve fallire |
| `scripts/controlla_vault.py` | questo quaderno |

I cedolini li fa `scripts/cedolini_finti.py`, in sei impaginazioni, tre imitate da [moduli veri](../Come-funziona/Moduli.md). Contengono trappole: il signor **Netto**, la ditta **Premio Presenza**, una voce col nome dentro, l'IBAN spezzato su due righe.

`prove/pagina.py` salva le schermate in una cartella non pubblicata. **Guardale**: vedi [gli errori già fatti](../Problemi/Errori-gia-fatti.md).
