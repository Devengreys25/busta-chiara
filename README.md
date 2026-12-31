# Pizza Spiegata

**Il tuo cedolino spiegato e controllato, senza farlo uscire dal telefono.**

Apri il PDF della busta paga e la pagina ti dice:

- **se torna**: somme, netto, contributi, IRPEF, detrazioni, tredicesima e paga minima del tuo livello. Se qualcosa non torna, trovi la domanda già scritta per l'ufficio paghe;
- **cosa vuol dire ogni riga**: cos'è, perché c'è, chi l'ha deciso e a che punto del contratto collettivo sta scritto;
- **cosa ti aspetta**: RAL, scatti e aumenti già firmati, TFR, tasse che tornano a fine anno, quanto vale un'ora in più, che rata reggi per la macchina o la casa, come dividere la paga.

Con due buste ti dice perché il netto è cambiato. Con tre o più fa il quadro dell'anno e una lettera sola con tutte le domande.

Pensata per chi è al primo lavoro: non dà niente per scontato.

> **Stato: prototipo.** Provato su cedolini inventati, alcuni dei quali imitano moduli Zucchetti e JOB, e sui cedolini veri di una persona. Sui cedolini veri l'impaginazione può non essere riconosciuta: in quel caso si scrivono i numeri a mano.

## La privacy

- Il file si legge nel browser. La pagina ha le connessioni bloccate e funziona in modalità aereo.
- Non cerchiamo cosa nascondere: teniamo **solo** le voci di paga che conosciamo e i loro importi. Tutto il resto non viene conservato.

Come funziona e cosa **non** garantisce: [la censura](vault/Come-funziona/Censura.md).

## Provarla

Dal telefono: **[devengreys25.github.io/pizza-spiegata](https://devengreys25.github.io/pizza-spiegata/)**

`docs/index.html` è tutta l'app, in un solo file: aprilo con il browser.

```
npm ci
npm test                      # il motore e la censura
npm run build                 # rifà docs/index.html
python3 prove/pagina.py       # la pagina in un browser vero, senza rete
```

## Per chi ci lavora

Il quaderno è in [vault/](vault/README.md): si legge qui o con Obsidian (*Apri cartella come vault*).

**Non aprire segnalazioni con il tuo cedolino**, nemmeno censurato: descrivi il problema a parole.

## Limiti

È un aiuto per capire, non una consulenza. Per una verifica vera ci sono i consulenti del lavoro, i CAF e i sindacati.

Scritto in gran parte con l'AI. Licenza [MIT](LICENSE). Carattere [Gabarito](https://github.com/naipefoundry/gabarito), [OFL 1.1](docs/LICENZA-gabarito.txt). Usa [pdf.js](https://github.com/mozilla/pdf.js) di Mozilla, [Apache 2.0](docs/LICENZA-pdfjs.txt).
