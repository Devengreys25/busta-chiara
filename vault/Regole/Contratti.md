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

## Autostrade e trafori, I192
| Dato | Fonte |
|---|---|
| Minimi della Sezione 1, quattro decorrenze fino al 1° gennaio 2028 | [zhrexpert.it](https://zhrexpert.it/rinnovi-ccnl/rinnovato-il-ccnl-autostrade-e-trafori-concessionari) |
| Contingenza, E.D.R., elemento aggiuntivo, scatti | [kitech.it](https://www.kitech.it/Retribuzione-stipendio-ccnl.aspx?CodiceCateg=37) |
| Scatti: uno ogni 2 anni, massimo 9 | [lavoro-economia.it](https://www.lavoro-economia.it/ccnl/ccnl.aspx?c=37) |
| Articoli della parte generale; con il cambio di livello gli scatti si conservano (art. 5) | [testo del CCNL 18 luglio 2023](https://www.ebinat.org/allegati/CCNL-AUTOSTRADE-E-TRAFORI.pdf) |
| Tredicesima a dicembre e premio annuo a giugno | [ilccnl.it](https://ilccnl.it/contratto/ccnl/autostrade-e-trafori) |

La tabella è stata confrontata con un cedolino vero: coincide.

- [ ] Mancano le sezioni da 2 a 5 e gli articoli della Sezione 1.

## Agenzie per il lavoro, V212 e V213
In missione vale la parità di trattamento con i dipendenti dell'azienda utilizzatrice (D.Lgs. 81/2015, art. 35). Disponibilità: 1.000 € lordi al mese a tempo pieno ([leggeinchiaro.it](https://leggeinchiaro.it/ccnl-agenzie-per-il-lavoro-somministrazione-tabelle-retributive/)).

## Feste
Dal 2026 il 4 ottobre è festa nazionale: legge 151/2025 ([IPSOA](https://www.ipsoa.it/documents/quotidiano/2025/10/13/4-ottobre-festa-nazionale-cambia-busta-paga-2026)).

## Le tabelle di `src/tabelle.js`
Undici contratti, raccolti il 29 dicembre 2026. Con Commercio e Autostrade fanno 13: circa 8,7 milioni di dipendenti su 15,6 del settore privato, con i numeri della [classifica 2025](https://www.contratticcnl.it/guide/ccnl-piu-diffusi/).

| Codice | Minimi da | Seconda fonte | Dubbi |
|---|---|---|---|
| C011 | [ilcalcolostipendionetto.it](https://ilcalcolostipendionetto.it/ccnl/metalmeccanico/) | [contrattometalmeccanici.it](https://www.contrattometalmeccanici.it/ccnl-metalmeccanici-e-aumenti-retributivi-giugno-2026/) | 2027 e 2028 possono salire con l'inflazione |
| C018 | [dovevalatuaral.com](https://www.dovevalatuaral.com/minimi-ccnl/metalmeccanico-confapi/) | [leggeinchiaro.it](https://leggeinchiaro.it/ccnl-metalmeccanica-confapi-pmi-tabelle-retributive/) | scatti letti solo per le categorie 1-4 |
| C030 | [ilccnl.it](https://ilccnl.it/ccnl/meccanici-orafi-odontotecnici---artigianato/metalmeccanica---artigianato/tabelleretributive) | [trovanorma.it](https://www.trovanorma.it/fonti/c2e0b2ed-e288-454e-9bd4-ec98028f0caf/ccnl-metalmeccanica-artigianato) | scade a fine 2026; un foglio provinciale parla di scatti da 10 € in certi casi |
| H05Y | [fisascatcislromaelazio.it](https://fisascatcislromaelazio.it/contratti/pubblici-esercizi) | [cglicenziamenti.it](https://www.cglicenziamenti.it/ccnl/h05y-pubblici-esercizi-e-ristorazione/) | gli scatti non entrano nella quattordicesima: l'app li conta, sovrastima di pochi euro |
| H052 | [federhotels.it](https://www.federhotels.it/SiteImgs/Il%20nuovo%20CCNL%20Turismo_agg%2005%2007%202024.pdf) | [leggeinchiaro.it](https://leggeinchiaro.it/ccnl-turismo-pubblici-esercizi-tabelle-retributive/) | scatti letti solo per i Quadri, gli altri presi uguali a H05Y; divisore 172 da confermare |
| I100 | [leggeinchiaro.it](https://leggeinchiaro.it/ccnl-logistica-trasporto-merci-tabelle-retributive-2026/) | [contrattotrasporti.it](https://www.contrattotrasporti.it/tabelle-retributive/) | sugli aumenti 2027 le fonti **non concordano**: non li abbiamo messi, dal 1° gennaio l'app avvisa |
| T151 | [dovevalatuaral.com](https://www.dovevalatuaral.com/minimi-ccnl/cooperative-sociali/) | [sindacato.it](https://www.sindacato.it/ccnl/cooperative-sociali) | un sito dà minimi più alti da gennaio 2026, ma tutti gli altri no; importo degli scatti non trovato; mese della mezza quattordicesima da confermare |
| K511 | [cglicenziamenti.it](https://www.cglicenziamenti.it/ccnl/k511-multiservizi-e-imprese-di-pulizia/) | [pagaccnl.com](https://pagaccnl.com/) | scatti diversi fra operai e impiegati: non messi |
| H442 | [kitech.it](https://www.kitech.it/Retribuzione-stipendio-ccnl.aspx?CodiceCateg=359) | [leggeinchiaro.it](https://leggeinchiaro.it/ccnl-studi-professionali-tabelle-retributive/) | un sito dà cifre diverse per 1°, 2° e 3° super: scartato |
| E012 | [tuttocalcolo.it](https://tuttocalcolo.it/stipendio-ccnl/alimentare-industria) | [ilccnl.it](https://ilccnl.it/contratto/ccnl/alimentari---industria) | aumento di gennaio 2027 letto solo in parte: l'app avvisa; scatti di 5° e 6° non letti |
| H008 | [oreora.it](https://oreora.it/ccnl.php?c=H008) | coincide con Commercio più 2,07 € di terzo elemento | una fonte sola; scatti non messi |

- [ ] Confermare ogni tabella sul testo firmato nell'archivio del CNEL.
- [ ] Mesi della quattordicesima: certi solo per H011, I192 e H442. Altrove l'app dice che può cambiare.

## Solo il nome
Lavoro domestico, edilizia, banche, chimici, gomma e plastica, tessile, estetica, vigilanza, farmacie. L'app li riconosce e propone «scrivo io i numeri».
