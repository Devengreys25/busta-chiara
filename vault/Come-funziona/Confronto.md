# Il confronto fra due mesi

`src/confronta.js` prende due letture e spiega la differenza di netto. **La somma delle cause fa sempre la differenza esatta**: se manca qualcosa, compare come «Arrotondamenti e resto».

1. I mesi si ordinano da soli. Stesso mese, mese o netto mancanti: lo dice e si ferma.
2. Se la paga è a ore si separano due effetti, che nel cedolino sono mescolati:
   - **ore pagate**: ore in più o in meno, alla tariffa di prima;
   - **valore dell'ora**: la tariffa nuova, sulle ore di adesso.
3. Se fra i due mesi è scattato un aumento della tabella del contratto, lo si dice.
4. Le altre voci si confrontano una per una. Si parte da quella che pesa di più.

Il grafico è una cascata: ogni barra comincia dove finisce quella prima, l'ultima è la differenza. Con tre o più mesi compaiono anche le colonne del netto, da zero.

Lavoro, smart working, ferie, permessi e festività contano insieme: spostare un'ora da una riga all'altra non è un motivo.

Scegliendo più file insieme, i fogli senza netto delle agenzie si scartano e si usano gli ultimi due mesi.
