# I moduli visti

Fac-simile pubblicati da studi e software house, **guardati** il 29 dicembre 2026. I file non sono nel repository: sono di altri. Le nostre imitazioni, con numeri nostri, le fa `scripts/cedolini_finti.py`.

| Modulo | Dove si vede | Imitazione |
|---|---|---|
| Zucchetti | [Studio Miazzo](https://www.studiomiazzo.it/wp-docs/Come%20si%20legge%20la%20busta%20paga%20Zucchetti.pdf) | `prove/cedolini/zucchetti-giusto.pdf` |
| JOB di Sistemi | [Studio Leandro Guidi](https://www.studioleandroguidi.it/wp-content/uploads/2013/02/cedolino_paga_facsimile.pdf) | `prove/cedolini/job-giusto.pdf` |

## Zucchetti
- Le tasse stanno **dentro** la tabella: «IRPEF lorda» ha il numero in «Importo base», non fra le trattenute.
- Gli importi **fra parentesi** sono figurativi: non entrano nei totali.
- «Assenze Retribuite» toglie dalla paga ciò che ricompare sotto come ferie o permessi. È un giro contabile: il grafico dei 100 € lo esclude.
- In fondo, dopo «Progressivi», «Imp. INPS» è il totale dell'**anno**.
- I codici sono lettere e numeri (`Z00001`, `ZPS000`).

- Il fac-simile ha **spiegazioni ai lati**, sulle stesse righe delle voci. Imitazione: `prove/cedolini/zucchetti-con-spiegazioni.pdf`.

## JOB di Sistemi
- Nella tabella ci sono solo le voci di paga. **Contributi e IRPEF sono in riquadri a parte**, ma contano nel totale delle trattenute.
- Le etichette sono sopra i numeri. Una casella vuota resta vuota: non si prende il numero della riga più in basso.
- Il riquadro delle tasse c'è due volte, mese e anno: vale il primo.
- Sotto la tabella c'è il calendario delle ore, pieno di numeri che non sono soldi.

## JOB di Sistemi, versione con gli asterischi
Visto su un cedolino vero. Nel repository c'è solo l'imitazione, con numeri inventati: `prove/cedolini/job-asterischi.pdf`.
- Accanto alle voci ci sono tre colonne, **C I N**. L'asterisco sotto N vuol dire «conta nel netto». Le righe senza (buoni pasto, TFR versato al fondo) sono scritte solo per informazione: restano fuori dalle somme e si mostrano a parte, in «In più, fuori dal netto».
- Nella casella della detrazione per lavoro ci sono **due numeri**: quello dopo «U.D.» è l'ulteriore detrazione, l'altro è lo sconto per chi lavora.
- **Imposta sostitutiva** in un riquadro suo. «IRPEF + IMP. SOST.» è la trattenuta totale: diventano due righe solo se la somma e il totale tornano. La cifra tassata a parte esce dall'imponibile fiscale.
- La paga ordinaria è in **giorni**: 25 giorni per la paga giornaliera, non ore. La paga intera è in «Retribuzione mensile», e da lì si stima la RAL.
- Ferie e permessi in una griglia, tre gruppi da quattro colonne. Il segno meno è in fondo al numero.
- Il secondo «Imponibile fiscale» è il totale dell'anno fino a quel mese.

## Provati sui file originali (29 dicembre 2026, versione 0.1)
- **JOB**: il grafico è giusto (86, 7, 7), confrontato con i totali del modulo.
- **Zucchetti**: totali giusti, trattenute non riconosciute. Corretto nella 0.2 su un'imitazione, **da riprovare sull'originale**.

## Zucchetti a griglia, usato dalle agenzie per il lavoro
Visto su un cedolino vero, con il permesso della persona. Nel repository c'è solo l'imitazione: `prove/cedolini/agenzia-giusto.pdf`.
- Etichette minuscole («C O M P E T E N Z E» con le lettere staccate) e dati a spaziatura fissa.
- Una tabella sola divisa da **tre intestazioni**: voci, contributi, addizionali. Ognuna cambia le colonne.
- Mese e anno in due caselle. Netto con gli asterischi davanti. «Emolumenti correnti» è l'imponibile fiscale.
- Il rimborso del 730 occupa due righe: una figurativa, «Saldo cont.», e una che conta, «Totale crediti da 730».
- I ratei sono righe di testo: `FERIE : Matur. … Goduto … Res.AP … Saldo …`.
- «PROGR. IMPON. FISCALE» dice quanto si è guadagnato finora: rende più stretta la stima delle detrazioni.
- **Due codici CNEL**: agenzia (V212) e azienda utilizzatrice. Per la paga conta il secondo.
- Chi è a tempo indeterminato con l'agenzia riceve anche un foglio quasi vuoto, senza netto. L'app lo riconosce e lo dice.

## Letti nelle guide pubblicate (30 dicembre 2026, versione 0.36)
Solo guide e fac-simile con dati inventati. Le buste di persone vere finite online non si aprono e non si usano. Le imitazioni, con numeri nostri, stanno in `prove/moduli.test.js`.

| Modulo | Fonte | Cosa ha di diverso |
|---|---|---|
| Con i due punti | [fac-simile «Rossi Mario»](https://it.scribd.com/document/670591561/fac-simile-cedolino-standard), visto intero | `PAGA BASE : 1.500,00` in riga; contributi e tasse nella tabella, sotto un totale parziale in «Dato base»; ferie e permessi affiancati, distinti da «maturate» e «maturati» |
| Zucchetti, quattro viste dei ratei | [guida di Nexum](https://nexumstp.it/wp-content/uploads/2019/01/comprendere-il-cedolino-paga-con-zucchetti.pdf) | «Spettante» al posto di «Maturato», «Residuo» o «Saldo», numeri col punto, `//` per le caselle vuote |
| Zucchetti, artigiani | [CNA Bergamo](https://bergamo.cna.it/wp-content/uploads/2024/01/come-leggere-un-cedolino-paga-cna-bergamo-1.pdf), viste le immagini | elementi della paga su più righe, totale in fondo al riquadro |
| Ratei a sei colonne | [Studio Miazzo](https://www.studiomiazzo.it/come-si-legge-la-busta-paga/) | «Annuale spettante» c'è ma non serve al saldo |
| Poste | [guida Failp](https://failp.it/wp-content/uploads/2022/10/GuidaFailpBustaPaga2022.pdf), solo le etichette | voci numerate, ferie in elenco: «Residuo Ferie A.P.», «Spett. Ferie A.C.», «Ferie fruite» |

Di Poste conosciamo i nomi delle caselle, non la loro posizione: l'imitazione è un'ipotesi.

## Non ancora visti da vicino
TeamSystem, ADP, INAZ: nelle guide trovate le etichette ci sono, un foglio intero leggibile no. NoiPA: solo la struttura delle pagine.
