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
- **Riassunto**: quanto arriva, i cento quadratini, cosa fare dopo, ferie, copia da condividere, cosa non è stato tenuto.
- **Righe**: guadagnato e tolto, voce per voce, più le parole difficili.
- **Controlli**: prima le cose da chiedere, poi quello che torna, poi quello che non si può sapere, poi i numeri da correggere.
- **Contratto**: il CCNL, la situazione della persona, il simulatore.

Il tasto Indietro torna all'inizio senza chiudere la pagina. Chi si ferma alla prima schermata deve avere già capito l'essenziale.
