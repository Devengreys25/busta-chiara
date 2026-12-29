# Errori già fatti

**L'elenco riga per riga mostrava `[object HTMLDetailsElement]`** (29 dicembre 2026). Tutte le prove passavano: contavano gli avvisi, non guardavano l'elenco. Lo ha trovato una schermata. Ora `prove/pagina.py` controlla che ogni riga ci sia e si apra.

**La prova della censura gridava al lupo** (29 dicembre 2026). Cercava il cognome «Netto» in tutto il risultato, dove `netto` è anche il nome di una nostra casella. Ora guarda i valori, non i nomi.
