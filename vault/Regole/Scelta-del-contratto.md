# Perché quel contratto

Raccolto il 29 dicembre 2026. Nel codice: `src/scelta-contratto.js`. Schermata: «Contratto».

| Regola | Fonte |
|---|---|
| Chi è iscritto a un'associazione applica il contratto firmato da quella, coerente con l'attività svolta | [Euroconference](https://www.ecnews.it/lavoro/blog/imprese-multiattivita-scelta-ccnl/) |
| Chi non è iscritto ha più libertà | [Edotto](https://edotto.com/articolo/la-scelta-del-ccnl-applicabile-ai-lavoratori-liberta-condizionata-per-i-datori-di-lavoro) |
| Il lavoratore non può pretendere un altro contratto, ma può usarlo come riferimento per la paga. Cassazione 32123/2025 | [Brocardi, art. 2070 c.c.](https://www.brocardi.it/codice-civile/libro-quinto/titolo-i/capo-iii/art2070.html) |
| Agenzia: stesso trattamento dei colleghi a parità di mansioni, premi di risultato compresi. D.lgs. 81/2015, art. 35; Cassazione 16328/2026 | [Euroconference](https://www.ecnews.it/lavoro/rapporto-di-lavoro/gestione-del-rapporto/parita-di-trattamento-economico-nel-lavoro-somministrato/) |
| A termine: 12 mesi senza motivo, fino a 24 con un motivo scritto; se manca diventa fisso | [Assolombarda](https://www.assolombarda.it/servizi/lavoro-e-previdenza/piattaforma-dei-contratti-di-lavoro/sezioni/lavoro-a-tempo-determinato/definizione/@@print-guide-pdf) |
| Apprendistato professionalizzante: dai 18 ai 29 anni | [Ministero del Lavoro](https://www.lavoro.gov.it/temi-e-priorita/orientamento-e-formazione/focus-on/Apprendistato/Pagine/default.aspx) |
| Autostrade: pezzi della paga (art. 32), EDR 10,33 € (art. 33), quota oraria mensile diviso 167 (art. 35), uno scatto ogni due anni (art. 36) | [testo del CCNL 18 luglio 2023](https://www.ebinat.org/allegati/CCNL-AUTOSTRADE-E-TRAFORI.pdf) |

## Da dove viene la paga
`src/origine.js` divide i pezzi fissi per chi li ha decisi: contratto nazionale, anzianità, accordo in più, non lo so. «Integrazioni» sta fra gli accordi: non è fra i pezzi dell'articolo 32. Se l'accordo sia aziendale o personale la busta non lo dice, e la pagina nemmeno. Una sigla che non conosciamo resta «non so dirtelo».

Autostrade, letto il 29 dicembre 2026 nel testo del 18 luglio 2023: l'I.D.R. (articolo 75) è un importo per livello, pagato 14 volte l'anno e utile per il TFR dal 1° gennaio 2024; per B1 è 28,55 €. L'elemento differenziato del 1997 (tabella C) per B1 è 40,28 €. Certi programmi paga li stampano come «INDS» ed «EAR»: l'IDR lo riconosciamo dall'importo, non dalla sigla.

Il «TOTALE» del riquadro in alto diventa la paga del mese solo se è la somma dei pezzi.

- [ ] Paga oraria con un'agenzia: su un cedolino vero è la paga del mese diviso 173,33, mentre il contratto Autostrade usa 167. Per le ore ordinarie, a 40 ore, su un anno il totale è lo stesso. Da capire quale vale per gli straordinari.

## Tredicesima e quattordicesima
Se sulla busta sono pagate a ore, `src/controlli.js` confronta la tariffa con quella normale. Se è più bassa cerca quali pezzi fissi fanno la differenza e propone una domanda: può essere giusto.

Autostrade, riletto il 30 dicembre 2026: l'I.D.R. è «per 14 mensilità» ma non entra nel calcolo degli altri istituti (art. 75). Tredicesima (art. 77) e premio annuo (art. 78) si calcolano su stipendio e contingenza; lo stipendio comprende superminimo, ad personam e scatti (art. 74). Gli importi aziendali non sono nominati. Quindi l'I.D.R. dovrebbe arrivare anche in quei due mesi, ma come riga sua: si chiede dov'è.

## Le nostre scelte
- `SETTORE` descrive il contratto con parole semplici e poche: serve a riconoscersi. **Non diciamo se il contratto è quello giusto**, perché dipende dall'attività dell'azienda e da cosa ha firmato.
- Il testo sulle agenzie diceva che i premi non sempre arrivano: corretto dopo la sentenza del maggio 2026.
