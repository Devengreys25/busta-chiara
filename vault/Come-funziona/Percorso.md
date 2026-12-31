# Il percorso, dal PDF alla pagina

```
PDF → pdf.js        pezzi di testo con posizione
    → lettura       id di voci, importi, mese         ← qui il testo finisce
    → controlli     torna / da chiedere / non verificabile
    → pagina        cosa è successo, riga per riga
    → copia         al massimo sei percentuali
```

| Passo | File |
|---|---|
| Estrarre il testo | `src/pdf.js` |
| [Leggere](Lettura.md) e [censurare](Censura.md) | `src/lettura.js`, `src/voci.js` |
| [Controllare](Controlli.md) | `src/controlli.js`, `src/regole.js` |
| Mostrare | `src/app.js` |
| Condividere | `src/copia.js` |

## Le quattro viste
- **Controllo**: quanto arriva, se torna, la pizza, le cose da chiedere, i numeri da correggere, le ferie.
- **La busta**: il fac-simile con i tuoi numeri, voce per voce, più le parole difficili.
- **Contratto**: il CCNL, perché proprio quello, cosa spetta, da dove viene la paga.
- **Stime**: RAL e prossimi aumenti, TFR, conguaglio, un'ora in più, [che rata reggi e come dividere la paga](Rate-e-risparmio.md).

Il tasto Indietro torna all'inizio senza chiudere la pagina. Chi si ferma alla prima schermata deve avere già capito l'essenziale.
