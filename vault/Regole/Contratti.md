# I contratti collettivi

Raccolti il 29 dicembre 2026. Nel codice: `src/contratti.js`.

## Il codice sul cedolino
Dal 1° maggio 2026 la busta paga dei dipendenti privati deve riportare il codice CNEL del contratto: decreto-legge 62/2026, art. 11, convertito dalla legge 112/2026 ([scheda della Camera](https://temi.camera.it/leg19/provvedimento/a-c-2700-salario-giusto-incentivi-all-occupazione-e-contrasto-al-caporalato-digitale.html)). Per questo l'app può riconoscerlo da sola.

I codici H011, C011, H052 e C030 vengono da un [documento INPS](https://www.inps.it/content/dam/inps-site/pdf/allegati/2663KEY-ddl_310_658_inps_allegato.pdf).

## Commercio, H011
Numeri degli articoli presi dall'**indice** del [testo integrato con il rinnovo del 22 marzo 2024](https://www.gruppogiovannini.it/wp-content/uploads/2026/06/CCNL-Terziario-Confcommercio-rinnovo-22-03-2024.pdf), non dalla lettura di ogni articolo. Dove l'indice non bastava a scegliere un articolo solo, l'app dà l'intervallo.

- [ ] Leggere gli articoli uno per uno e restringere gli intervalli.
- [ ] Dal 2026 può esserci un testo più nuovo: un sito parla del 3 febbraio 2026. Controllare che la numerazione non sia cambiata.

### Minimi e scatti
| Dato | Valore | Fonte |
|---|---|---|
| Minimi dal 1° novembre 2026 e dal 1° febbraio 2027 | in `src/contratti.js` | [sindacato.it](https://www.sindacato.it/ccnl/commercio-terziario-confcommercio) e [leggeinchiaro.it](https://leggeinchiaro.it/ccnl-commercio-guida-completa-2026-2027/), concordi |
| Scatti | uno ogni 3 anni, massimo 10, importo per livello | [sindacato.it](https://www.sindacato.it/ccnl/commercio-terziario-confcommercio/scatti-di-anzianita), art. 205 |
| Cambio di livello | gli scatti già presi si ricalcolano al nuovo importo solo allo scatto successivo | stessa pagina |

- [ ] Sono siti di guide: confermare sulle tabelle firmate.
- [ ] Il «terzo elemento» cambia per provincia (2,07 € in alcune tabelle): non è nel conto.
- [ ] Le percentuali di paga degli apprendisti: non ancora inserite, l'app chiede il livello con cui si è pagati ora.

## Gli altri
C011, C030 e H052: solo il nome. L'app dice quale capitolo cercare, non inventa numeri.
