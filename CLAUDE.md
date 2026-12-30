# Per chi modifica questo progetto con Claude

Parti da [vault/README.md](vault/README.md). Le regole che non si toccano:

1. Nessuna stringa del PDF esce da `src/lettura.js`. Solo id di voci note e numeri.
2. Nessuna connessione, nessuna AI online, nessuna statistica d'uso.
3. Una regola fiscale entra solo con fonte e data in `vault/Regole/`.
4. Mai «l'azienda ha sbagliato»: si propone una domanda.
5. Nel repository solo cedolini inventati, fatti da `scripts/cedolini_finti.py`.
6. Prima del commit: `npm test`, `npm run build`, `npm run vault`, `python3 prove/pagina.py`, `python3 scripts/controlla_vault.py`.
