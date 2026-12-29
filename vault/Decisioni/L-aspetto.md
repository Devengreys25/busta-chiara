# L'aspetto: la paga è una pizza

**Quando:** 29 dicembre 2026, versione 0.13. Prima c'erano cento quadratini su fondo blu.

## Il problema
La prima pagina sembrava una lista di funzioni e i colori non piacevano. Una versione tutta verde e sobria era «troppo professionale». Abbiamo disegnato undici bozze: la pizza ha vinto.

## Cosa abbiamo scelto
- **Prima poche domande:** ogni strumento ne fa da una a tre, risponde in alto con un numero e una frase, e lascia aperto al massimo un grafico. Il resto è chiuso in «Rendilo più preciso» e «Se vuoi capire meglio». Al posto della RAL basta il netto di un mese. Prima c'erano fino a undici caselle: «troppo complessi a primo impatto». Codice in `src/facile.js`.
- **I piatti:** nel riassunto, sotto la pizza, quattro riquadri colorati con un disegno e un titolo corto, più il pizzaiolo che annuncia le cose da chiedere. Prima erano sei barre uguali: «poco d'impatto, non è friendly».
- **Tolta per ora:** l'immagine da mandare agli amici. L'idea piace, ma va ripensata come «la pizza per te». Il disegno è ancora in `src/copia.js`, non collegato.
- **Cosa ti spetta:** la carta della pizzeria, tenuta in mano dal pizzaiolo. Un capitolo per volta con le linguette, una riga aperta per volta; su computer i capitoli stanno tutti in vista. Scelta fra cinque bozze: le schede colorate della 0.24 erano disordinate. Le linguette escono dal bordo come in una cartellina, scelte fra sei bozze: il bordo prende il colore di quella aperta, e le icone hanno due sole tinte. I colori vanno dal giallo al rosso, come il forno: scelti fra sei palette. Codice in `src/carta.js`.
- **I controlli:** un timbro verde per argomento (somme, ferie, pensione, tasse), giallo se qualcosa è da chiedere. Prima erano dieci righe con scritto «Torna».
- **Il fac-simile:** è la sezione «La busta», al posto di «Righe» (erano due posti per la stessa cosa). Ogni casella si tocca e si spiega; «Come si arriva a queste cifre» mostra i conti (`src/conti.js`). Un cedolino disegnato con i numeri letti, a sezioni da toccare. Nome, codice fiscale e azienda restano coperti perché non li abbiamo. Ha il timbro FAC-SIMILE e non si scarica: non deve poter passare per un documento vero.
- **Un'idea sola:** la paga è una pizza e qualcuno ne ha mangiato qualche fetta. Sta nella prima pagina, nel riassunto, nel foglio semplice, nell'immagine da condividere e nell'icona.
- **È un grafico vero:** ogni fetta è larga quanto la sua percentuale. Le forme stanno in `src/pizza.js`, uguali per pagina e immagini.
- **Ogni voce ha un ingrediente:** mozzarella a te, olive alla pensione, ananas su fondo arancione alle tasse (il rosso scuro si confondeva con lo sfondo), formaggi a Regione e Comune, pesto al resto. Colori diversi anche in chiarezza, non solo in tinta.
- **La pizza del mese:** un nome secondo le voci della busta. Straordinari: doppia mozzarella; lavoro da casa: da asporto; ferie: marinara; mensilità in più: bordo ripieno. Regole in `src/pizza.js`.
- **Il pizzaiolo:** spiega le fette in un fumetto. Nella versione 0.15 c'erano solo i nomi delle pizze scritti accanto alle voci: sembravano etichette.
- **La cucina:** la pizza grande e fumante sul banco è il netto, tutto il resto si conta: ogni oggetto è un euro su 100. Tasse: ciocchi di legna nel forno (più tasse, più fiamma). Contributi: scatole d'asporto impilate, da parte per dopo (la vetrinetta della 0.18 piaceva meno). Da tasse e contributi si apre l'approfondimento: [[Destinazioni]]. Regione e Comune: lampioni in strada. Altro: monete nel barattolo. Si tocca un oggetto o il suo cartello e gli altri si attenuano. Disegni in `src/pizzeria.js`. Niente giudizi: le tasse tengono acceso il forno di tutti, e basta.
- **La tua fetta sta in basso e non si stacca.** Quelle degli altri sì.
- **Il campo rosso è la risposta, il foglio color farina sono le prove.**
- **Le domande:** nella prima pagina quattro domande e «Tutte le domande», che apre un elenco semplice di tredici. Niente gruppi da aprire, contatori o spiegazioni sotto ogni voce. Prima abbiamo provato un menù a gruppi, poi uno ad albero (0.17): «troppo complesso».
- Un carattere solo, Gabarito, dentro il file.

## Fin dove si scherza
Si scherza sulla pizza, mai sui soldi che mancano. Con malattia, congedi, permessi 104 o pignoramenti la pizza del mese e la cucina non compaiono. Nei controlli, nelle domande per l'ufficio paghe e nei casi seri (licenziamento, stipendi non pagati) il tono resta diretto e basta.

## Da dove vengono le regole
Dalle indicazioni di [Taste Skill](https://github.com/Leonxlnx/taste-skill) (licenza MIT): farsi capire in tre secondi, un soggetto che domina, colori presi da un materiale vero, niente decorazioni. Abbiamo usato il testo; i suoi programmi non sono nel progetto e non sono stati eseguiti.

## Regole pratiche
- Ogni grafico risponde a una domanda. Le barre partono da zero; se una scala non parte da zero, lo si scrive.
- Percentuale e importo insieme: la prima si ricorda, il secondo si controlla.
- Ciò che sale è verde scuro, ciò che scende ambra: si distinguono anche per chiarezza.
- Le fette piccole hanno sempre la loro riga sotto, con nome e importo. Le righe sono uno scontrino: guadagnato, meno tolto, resta a te. Scelto fra sei bozze, dopo due elenchi con i pallini che si confondevano con lo sfondo.
- Le azioni principali si vedono senza scorrere, anche su un telefono piccolo.
- Movimento solo quando arriva la pizza, quando si stacca una fetta, nel fuoco e nel viso del pizzaiolo, mai per chi ha chiesto meno animazioni.
- **Le domande** hanno una scheda loro nella barra in basso, con sei riquadri illustrati: in fondo al riassunto non si vedevano. La barra resta anche dentro una domanda, così non serve «Ricomincia» per tornare alla busta.
