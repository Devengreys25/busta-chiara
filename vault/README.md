# Pizza Spiegata: il quaderno di chi ci lavora

**L'obiettivo:** un giovane al primo lavoro, ma anche chiunque altro, apre il suo cedolino e capisce cosa è successo ai suoi soldi. Senza conoscere le paghe e senza dare i suoi dati a nessuno.

Si legge su GitHub oppure con [Obsidian](https://obsidian.md): *Apri cartella come vault* e scegli `vault`.

## Da dove partire
- [Voglio cambiare qualcosa: dove guardo?](Dove-guardo.md)
- [Le parole del cedolino](Glossario.md)
- [Le voci della busta, una per una](Voci/README.md)
- [I contratti, con minimi e articoli](Contratti/README.md)
- [Cosa fa il sito, e cosa ha smesso di fare](Decisioni/Tre-cose-sole.md)

## Come funziona
1. [Il percorso, dal PDF alla pagina](Come-funziona/Percorso.md)
2. [La lettura](Come-funziona/Lettura.md)
3. [La censura](Come-funziona/Censura.md)
4. [I controlli](Come-funziona/Controlli.md)
5. [Il simulatore](Come-funziona/Simulatore.md)
6. [Il confronto fra due mesi](Come-funziona/Confronto.md)
   - [Tutto l'anno, con una lettera sola](Come-funziona/Anno-intero.md)
7. [La mia RAL](Come-funziona/La-mia-RAL.md)
8. [Gli altri strumenti](Come-funziona/Strumenti.md)
   - [Che rata reggo, come divido la paga](Come-funziona/Rate-e-risparmio.md)
9. [Aggiungere un contratto](Guide/Aggiungere-un-contratto.md)
10. [I moduli visti](Come-funziona/Moduli.md)

## Le regole fiscali
- [2026](Regole/2026.md)
- [2027](Regole/2027.md)
- [Fonti dei contratti](Regole/Contratti.md)
- [I livelli](Regole/Livelli.md)
- [Cosa c'è nei contratti](Regole/Clausole.md)
- [Il superminimo](Regole/Superminimo.md)
- [Rate e risparmio](Regole/Rate-e-risparmio.md)
- [Perché quel contratto](Regole/Scelta-del-contratto.md)

## Guide pratiche
- [Aggiungere una voce di paga](Guide/Aggiungere-una-voce.md)
- [Aggiungere un anno](Guide/Aggiungere-un-anno.md)
- [Le prove](Guide/Prove.md)
- [Il sito e i tester](Guide/Sito-e-tester.md)

## Il perché delle cose
- [Le decisioni prese](Decisioni/README.md)
- [Le misure](Misure/Misure.md)
- [Limiti noti](Problemi/Limiti-noti.md)
- [Errori già fatti](Problemi/Errori-gia-fatti.md)
- [Le prossime tappe](Problemi/Tappe.md)

## Le regole di questo quaderno
- Una cosa sta in un posto solo: altrove si collega.
- Cambia il codice, cambia la pagina, nello stesso commit.
- **Niente cedolini veri**, nemmeno censurati, nemmeno «solo un numero».
- Le cartelle `Voci` e `Contratti` le scrive `npm run vault`: non si toccano a mano.
- `scripts/controlla_vault.py` controlla collegamenti e file nominati, a ogni push.
