# Voglio cambiare… dove guardo?

| Voglio cambiare… | Guarda |
|---|---|
| Cos'è una voce | `src/voci.js` |
| Perché c'è, chi l'ha deciso, cosa controllare | `src/perche.js`, con [il tono giusto](Decisioni/Il-tono.md) |
| Il confronto fra due mesi | `src/confronta.js` per i conti, `src/pagina-confronta.js` per i testi: [come funziona](Come-funziona/Confronto.md) |
| Il confronto con gli altri per età | `src/posizione.js` e [i dati](Regole/Retribuzioni.md) |
| Il simulatore | `src/simula.js` per i conti, `src/pagina-simula.js` per la pagina: [come funziona](Come-funziona/Simulatore.md) |
| Minimi e scatti | `src/contratti.js` e [Contratti](Regole/Contratti.md) |
| Gli articoli del CCNL | `src/contratti.js` e [Contratti](Regole/Contratti.md) |
| Una voce che non viene riconosciuta | [Aggiungere una voce](Guide/Aggiungere-una-voce.md) |
| Aliquote, soglie, detrazioni | `src/regole.js`, insieme a [2026](Regole/2026.md) |
| Quando un controllo dice «da chiedere» | `src/controlli.js` e [I controlli](Come-funziona/Controlli.md) |
| Le domande per l'ufficio paghe | `src/controlli.js`, il campo `domanda` |
| Come si trovano colonne e totali | `src/lettura.js` e [La lettura](Come-funziona/Lettura.md) |
| La RAL dalla busta, il confronto e i prossimi anni | `src/stipendio.js`, `src/pagina-stipendio.js` e [come funziona](Come-funziona/La-mia-RAL.md) |
| I minimi dei contratti | `src/tabelle.js` e [come aggiungerne uno](Guide/Aggiungere-un-contratto.md) |
| Paga minima, conguaglio, dimissioni, offerte, ore in più, TFR | `src/strumenti.js`, `src/pagine-strumenti.js` e [le regole](Regole/Strumenti.md) |
| Il confronto con la partita IVA | `src/partita-iva.js` e [le regole](Regole/Partita-IVA.md) |
| Il cedolino rifatto semplice | `src/semplice.js` e [come funziona](Come-funziona/Foglio-semplice.md) |
| L'immagine da condividere | `src/copia.js` |
| Le schermate e i testi | `src/app.js`, i mattoni comuni in `src/pezzi.js` |
| Colori, spazi e carattere | `src/stile.css` e [l'aspetto](Decisioni/L-aspetto.md) |
| Il blocco delle connessioni | `scripts/costruisci.mjs` |
| Un cedolino di prova | `scripts/cedolini_finti.py` |

`docs/index.html` **non si tocca a mano**: lo scrive `npm run build`.
