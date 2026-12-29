# L'aspetto: la paga è una pizza

**Quando:** 29 dicembre 2026, versione 0.13. Prima c'erano cento quadratini su fondo blu.

## Il problema
La prima pagina sembrava una lista di funzioni e i colori non piacevano. Una versione tutta verde e sobria era «troppo professionale». Abbiamo disegnato undici bozze: la pizza ha vinto.

## Cosa abbiamo scelto
- **Un'idea sola:** la paga è una pizza e qualcuno ne ha mangiato qualche fetta. Sta nella prima pagina, nel riassunto, nel foglio semplice, nell'immagine da condividere e nell'icona.
- **È un grafico vero:** ogni fetta è larga quanto la sua percentuale. Le forme stanno in `src/pizza.js`, uguali per pagina e immagini.
- **Ogni voce ha un ingrediente:** mozzarella a te, olive alla pensione, salame alle tasse, formaggi a Regione e Comune, pesto al resto. Colori diversi anche in chiarezza, non solo in tinta.
- **La pizza del mese:** un nome secondo le voci della busta. Straordinari: doppia mozzarella; lavoro da casa: da asporto; ferie: marinara; mensilità in più: bordo ripieno. Regole in `src/pizza.js`.
- **Il pizzaiolo:** spiega le fette in un fumetto e tiene in mano il menù. Nella versione 0.15 c'erano solo i nomi delle pizze scritti accanto alle voci: sembravano etichette.
- **La cucina:** la pizza grande e fumante sul banco è il netto, tutto il resto si conta: ogni oggetto è un euro su 100. Tasse: ciocchi di legna nel forno (più tasse, più fiamma). Contributi: scatole d'asporto impilate, da parte per dopo (la vetrinetta della 0.18 piaceva meno). Da tasse e contributi si apre l'approfondimento: [[Destinazioni]]. Regione e Comune: lampioni in strada. Altro: monete nel barattolo. Si tocca un oggetto o il suo cartello e gli altri si attenuano. Disegni in `src/pizzeria.js`. Niente giudizi: le tasse tengono acceso il forno di tutti, e basta.
- **La tua fetta sta in basso e non si stacca.** Quelle degli altri sì.
- **Il campo rosso è la risposta, il foglio color farina sono le prove.**
- **Il menù:** undici strumenti in tre gruppi. Il gruppo è una barra piena con il numero di voci, le voci sono rientrate e appese a una linea, e se ne apre uno per volta. Prima gruppi e voci avevano lo stesso stile e non si capiva cosa stesse dentro cosa.
- Un carattere solo, Gabarito, dentro il file.

## Fin dove si scherza
Si scherza sulla pizza, mai sui soldi che mancano. Con malattia, congedi, permessi 104 o pignoramenti la pizza del mese e la cucina non compaiono. Nei controlli, nelle domande per l'ufficio paghe e nei casi seri (licenziamento, stipendi non pagati) il tono resta diretto e basta.

## Da dove vengono le regole
Dalle indicazioni di [Taste Skill](https://github.com/Leonxlnx/taste-skill) (licenza MIT): farsi capire in tre secondi, un soggetto che domina, colori presi da un materiale vero, niente decorazioni. Abbiamo usato il testo; i suoi programmi non sono nel progetto e non sono stati eseguiti.

## Regole pratiche
- Ogni grafico risponde a una domanda. Le barre partono da zero; se una scala non parte da zero, lo si scrive.
- Percentuale e importo insieme: la prima si ricorda, il secondo si controlla.
- Ciò che sale è verde scuro, ciò che scende ambra: si distinguono anche per chiarezza.
- Le fette piccole hanno sempre la loro riga sotto, con nome e importo.
- Le azioni principali si vedono senza scorrere, anche su un telefono piccolo.
- Movimento solo quando arriva la pizza, quando si stacca una fetta, nel fuoco e nel viso del pizzaiolo, mai per chi ha chiesto meno animazioni.
