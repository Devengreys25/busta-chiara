# Il simulatore

Si apre dalle Stime quando la busta non basta per la RAL o il contratto non ha la tabella.

Da livello e anni di lavoro, o da una RAL, alle dodici buste di un anno. I conti sono in `src/simula.js`.

1. Lordo al mese = minimo del livello + scatti maturati + superminimo, per la percentuale di orario.
2. Contributi, poi IRPEF **dell'anno intero**, sconti e bonus: [regole 2026](../Regole/2026.md).
3. Tredicesima e quattordicesima si tassano all'aliquota più alta raggiunta, senza sconti. Quello che resta si divide per dodici.

Così la somma delle buste fa sempre il netto dell'anno.

## Cosa fa salire la busta
Prossimo scatto, livello sopra, aumento già firmato. Con il cambio di livello gli scatti già presi restano al vecchio importo.

## I grafici
- **La scala del contratto**: il minimo di ogni livello, da zero.
- **I prossimi 10 anni**: aumenti già firmati, poi solo scatti. La scala parte dal netto di oggi e la pagina lo dice.

## Cosa non sa
Addizionali di Regione e Comune, altri redditi, familiari, straordinari, anno iniziato a metà. Lo dice sotto il risultato.

## Confronto con altri
Quarto livello, 14 mensilità: noi circa 1.550 € in un mese normale **senza** addizionali. Altri siti stimano fra 1.470 e 1.519 €, con ipotesi loro. Lo scarto è compatibile con le addizionali, ma non l'abbiamo dimostrato.
