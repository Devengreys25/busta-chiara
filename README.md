# Busta Chiara

**Il tuo cedolino spiegato e controllato, senza farlo uscire dal telefono.**

Apri il PDF della busta paga e la pagina ti dice:

- **dove vanno i soldi**: ogni 100 € che guadagni, quanti restano a te e quanti vanno a pensione, tasse e altro;
- **se i conti tornano**: somme, netto, contributi, IRPEF e detrazioni. Se qualcosa non torna, trovi la domanda già scritta per l'ufficio paghe;
- **cosa vuol dire ogni riga**: cos'è, perché c'è, chi l'ha deciso e a che punto del contratto collettivo sta scritto.

- **perché il netto è cambiato**: scegli due mesi e vedi cosa pesa di più, al centesimo;
- **cosa hai da parte**: ferie, ex festività e permessi;
- **che busta aspettarti**: dal livello o dalla RAL a un anno di buste, con scatti di anzianità, cambio di livello e aumenti già firmati (per ora CCNL Commercio e Autostrade).
- **il tuo cedolino rifatto semplice**: un foglio A4 chiaro, in PDF o immagine, senza nome né azienda;
- **se conviene la partita IVA**: quanto fatturare per stare come da dipendente, contando TFR e pensione;
- **la tua RAL**, stimata dalla busta, con il confronto con chi ha la tua età e un cursore per scatti e livelli;
- **più contratti**: minimi di 13 CCNL, dai metalmeccanici ai bar; per gli altri scrivi tu il minimo e funziona tutto;
- **mi pagano il giusto**, quanto torna a fine anno, quale offerta vale di più, cosa spetta se vai via, quanto vale un'ora in più, quanto TFR hai;
- **a che punto sei**: rispetto a chi ha la tua età (dati Istat) e nella scala del tuo contratto.

Pensata per chi è al primo lavoro: non dà niente per scontato.

> **Stato: prototipo.** Provato su cedolini inventati, alcuni dei quali imitano moduli Zucchetti e JOB, e sui cedolini veri di una persona. Sui cedolini veri l'impaginazione può non essere riconosciuta: in quel caso si scrivono i numeri a mano.

## La privacy

- Il file si legge nel browser. La pagina ha le connessioni bloccate e funziona in modalità aereo.
- Non cerchiamo cosa nascondere: teniamo **solo** le voci di paga che conosciamo e i loro importi. Tutto il resto non viene conservato.
- La copia da condividere è un'immagine nuova, con sole percentuali.

Come funziona e cosa **non** garantisce: [la censura](vault/Come-funziona/Censura.md).

## Provarla

Dal telefono: **[devengreys25.github.io/busta-chiara](https://devengreys25.github.io/busta-chiara/)**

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
