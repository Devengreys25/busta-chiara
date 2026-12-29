# Aggiungere una voce di paga

1. In `src/voci.js` cerca se la voce c'è già con un altro nome: se sì, aggiungi solo la forma di scrittura.
2. Le forme si scrivono senza accenti, punti e maiuscole: «Add.le reg.» diventa `add le reg`.
3. La forma deve descrivere **tutta** l'etichetta. Niente `.*`: farebbe passare i nomi.
4. Scrivi la spiegazione come la diresti a un amico.
5. Se racconta salute, sindacato, famiglia o debiti, mettila `delicata`.
6. Aggiungi la scrittura nuova alle prove in `prove/censura.test.js`, poi `npm test`.

Anno e numero di rata in fondo sono già gestiti.
