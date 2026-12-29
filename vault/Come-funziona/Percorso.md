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

## L'ordine della pagina
1. Quanto ti arriva. 2. Dove va il resto, su 100 €. 3. Il contratto e la tua situazione. 4. Riga per riga. 5. I conti tornano? 6. Le parole difficili. 7. I numeri letti, da correggere. 8. Cosa è rimasto coperto. 9. La copia.

Chi si ferma alla prima schermata deve avere già capito l'essenziale.
