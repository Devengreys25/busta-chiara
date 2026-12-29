# Errori già fatti

**Cinque domande su una busta giusta** (29 dicembre 2026). Su un modulo mai visto sommavamo anche righe scritte solo per informazione, e prendevamo uno sconto per un altro. La pagina diceva «chiedi» cinque volte dove tornava tutto. Ora c'è l'imitazione `job-asterischi.pdf`.

**Con 100 ore o più la paga spariva** (29 dicembre 2026). «H 100,000» veniva letto come una parola sola, perché il numero più lungo si avvicina all'unità. Ora un importo comincia sempre una cella nuova.

**Il primo cedolino vero non si leggeva quasi per niente** (29 dicembre 2026). 20 prove su 20 passavano, ma il modulo delle agenzie è fatto in un altro modo. Una prova inventata da noi dice solo che leggiamo quello che ci immaginiamo.

**«TFR» chiudeva la tabella** (29 dicembre 2026). È il titolo di un riquadro, ma anche un pezzo di «Festività no TFR». Ora un titolo vale solo se sulla riga non ci sono importi.

**«Altre trattenute 34 €» quando non avevamo capito niente** (29 dicembre 2026). Sul fac-simile Zucchetti originale le voci non venivano riconosciute e finivano tutte lì, senza avvisare. Ora c'è un gruppo «Non riconosciute», un avviso in alto e un rapporto di lettura senza dati personali.

**Provare solo su cedolini immaginati da noi** (29 dicembre 2026). La prima versione passava 13 prove su 13, ma aveva un'idea sbagliata: che tutto stesse in una tabella. Guardando due [moduli veri](../Come-funziona/Moduli.md) sono emersi diversi errori di lettura.

**L'elenco riga per riga mostrava `[object HTMLDetailsElement]`** (29 dicembre 2026). Tutte le prove passavano: contavano gli avvisi, non guardavano l'elenco. Lo ha trovato una schermata. Ora `prove/pagina.py` controlla che ogni riga ci sia e si apra.

**La prova della censura gridava al lupo** (29 dicembre 2026). Cercava il cognome «Netto» in tutto il risultato, dove `netto` è anche il nome di una nostra casella. Ora guarda i valori, non i nomi.

## I conti tornavano, le regole no
Un ricalcolo indipendente dava gli stessi numeri, ma mancavano i 65 € di detrazione e il TFR era tassato sempre al 23%. Rifare la matematica non basta: vanno rilette anche le fonti. Corretto nella 0.10.1.
