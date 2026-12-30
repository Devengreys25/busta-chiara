# Aggiungere un anno

1. Copia [2026](../Regole/2026.md) in una pagina nuova e aggiorna ogni riga **dalla fonte ufficiale**.
2. In `src/regole.js` aggiungi l'anno a `REGOLE`. Non modificare gli anni passati: servono per i cedolini vecchi.
3. In `scripts/cedolini_finti.py` aggiungi un cedolino giusto e uno sbagliato di quell'anno.
4. L'anno in uso lo sceglie `annoRegole()` dalla data di oggi: nei testi non scriverlo a mano.
5. Rifai le prove con l'orologio spostato all'anno nuovo.

Prima arriva la legge di bilancio, a fine dicembre. Poi la circolare INPS, a fine gennaio: fino ad allora l'anno nuovo tiene `inpsProvvisorio`.
