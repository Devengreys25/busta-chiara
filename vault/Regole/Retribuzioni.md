# Quanto prendono gli altri

Raccolto il 29 dicembre 2026. Nel codice: `src/posizione.js`.

| Dato | Valore | Fonte |
|---|---|---|
| Mediana oraria lorda 2021, per età e qualifica | impiegati e dirigenti 11,70 / 14,54 / 17,66; operai 10,24 / 11,02 / 11,56; apprendisti 9,03 / 10,01 / 10,28 | tabella Istat riportata nei [quesiti delle Olimpiadi di statistica 2025](https://www.istat.it/wp-content/uploads/2024/12/Quesiti-I-II-OIS-2025-Senza-soluzioni.pdf) |
| Controllo sul totale 2021 | 11,69 | [report Istat, gennaio 2024](https://www.istat.it/wp-content/uploads/2024/01/REPORT_RACLI_2023.pdf): coincide |
| Primo e nono decile 2022 | 8,42 e 21,98 | [report Istat, febbraio 2025](https://www.istat.it/wp-content/uploads/2025/02/REPORT_RACLI_2024.pdf) |
| Crescita delle paghe contrattuali | dicembre 2021 = 100, giugno 2026 = 113,0 | [Istat, aprile-giugno 2026](https://www.istat.it/wp-content/uploads/2026/07/Comunicato-APRILE_GIUGNO-2026.pdf) |

## Le nostre scelte
- **Mediana, non media**: poche paghe altissime alzano la media.
- **Mensilità in più comprese, da tutte e due le parti.** L'Istat divide tutta la retribuzione lorda su cui si versano i contributi per tutte le ore pagate ([glossario del report di febbraio 2025](https://www.istat.it/wp-content/uploads/2025/02/REPORT_RACLI_2024.pdf)): tredicesima e quattordicesima non sono nominate, ma ci rientrano. Noi dividiamo il lordo dell'anno per 52 settimane. Se la persona scrive il netto di un mese, dalla 0.37 si chiede quante mensilità ha: fra 13 e 14 cambia parecchio.
- **Paga oraria**: così il part-time si confronta con il tempo pieno.
- Portare i dati a oggi con l'indice (× 1,13 dal 2021, × 1,12 dal 2022) è una **stima nostra**. Il secondo fattore è arrotondato.
- Gli impiegati dell'Istat comprendono i dirigenti: fra i più grandi la mediana può risultare un po' alta.

## Cosa non si può dire
Il mestiere preciso a ogni età: non abbiamo trovato dati pubblici. Meglio dirlo che inventare una tabella.

- [ ] Cercare nella banca dati Istat l'incrocio età per qualifica del 2022 o più recente.
