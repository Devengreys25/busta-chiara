# Il simulatore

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

## Crea la pizza
Dalla 0.37. Parte da quello che ti dicono al colloquio: RAL, netto o solo il livello. I conti sono in `src/offerta.js`, la pagina in `src/pagina-crea.js`.
- Usa gli stessi minimi e le stesse tasse del simulatore. Il risultato ha la forma di una busta letta, così lo mostrano le pagine che ci sono già, con l'etichetta «Busta immaginata».
- Senza contratto si contano 13 mensilità, e la pagina dice che è un'ipotesi.
- Senza livello si propone il più alto che quella paga copre: è un'ipotesi anche quella.
- Sotto il minimo si propone una domanda. Per gli apprendisti no: possono avere un livello più basso o una percentuale.
- Niente PDF e niente controlli: una busta inventata non deve sembrare un documento, e controllare i nostri numeri non direbbe niente.
- I buoni pasto contano 20 giorni al mese e restano fuori dal netto.
