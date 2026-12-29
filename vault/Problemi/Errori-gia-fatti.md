# Errori già fatti

**«Altre trattenute 34 €» quando non avevamo capito niente** (29 dicembre 2026). Sul fac-simile Zucchetti originale le voci non venivano riconosciute e finivano tutte lì, senza avvisare. Ora c'è un gruppo «Non riconosciute», un avviso in alto e un rapporto di lettura senza dati personali.

**Provare solo su cedolini immaginati da noi** (29 dicembre 2026). La prima versione passava 13 prove su 13, ma aveva un'idea sbagliata: che tutto stesse in una tabella. Guardando due [moduli veri](../Come-funziona/Moduli.md) sono emersi diversi errori di lettura.

**L'elenco riga per riga mostrava `[object HTMLDetailsElement]`** (29 dicembre 2026). Tutte le prove passavano: contavano gli avvisi, non guardavano l'elenco. Lo ha trovato una schermata. Ora `prove/pagina.py` controlla che ogni riga ci sia e si apra.

**La prova della censura gridava al lupo** (29 dicembre 2026). Cercava il cognome «Netto» in tutto il risultato, dove `netto` è anche il nome di una nostra casella. Ora guarda i valori, non i nomi.
