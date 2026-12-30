// La pizza per te: cosa c'è nel tuo lavoro oltre alla paga base, e cosa si può chiedere.
// Qui i dati, provati; il disegno sta in pagina-pizza.js. Regole e fonti: vault/Regole/Primo-lavoro.md.
import { CLAUSOLE } from './clausole.js';
import { CONTRATTI } from './contratti.js';
import { euro } from './controlli.js';
import { sommaScritto } from './strumenti.js';

// `chiedi`: la frase per chi assume. Senza, non si chiede: dipende dal contratto o dal tempo.
export const INGREDIENTI = [
  { id: 'pasti', nome: 'Buoni pasto', gusto: 'i funghi', come: 'Non sono obbligatori per legge: li decide il contratto o l\'azienda. Fino a 10 € al giorno, se sono elettronici, non ci paghi tasse.', chiedi: 'se sono previsti i buoni pasto, e di che importo' },
  { id: 'piu', nome: 'Più del minimo', gusto: 'il basilico', come: 'Si chiama superminimo: è la parte che si tratta quando ti assumono o quando chiedi un aumento.', chiedi: 'se c\'è spazio per un superminimo sopra il minimo del mio livello' },
  { id: 'pensione', nome: 'Fondo pensione', gusto: 'le olive', come: 'In alcuni contratti, se ti iscrivi al fondo di categoria anche l\'azienda ci mette una quota. Se non ti iscrivi, quella quota non la prendi.', chiedi: 'qual è il fondo pensione del contratto e quanto versa l\'azienda se mi iscrivo' },
  { id: 'sanita', nome: 'Assistenza sanitaria', gusto: 'i peperoni', come: 'Alcuni contratti la prevedono, pagata in tutto o in parte dall\'azienda. Può esserci anche se sulla busta non la vedi: chiedi.', chiedi: 'se il contratto prevede un fondo sanitario e come mi registro' },
  { id: 'casa', nome: 'Lavoro da casa', gusto: 'il salame', come: 'Serve un accordo scritto fra te e l\'azienda. Non basta chiederlo, ma chiederlo è il primo passo.', chiedi: 'se è possibile un accordo per lavorare da casa qualche giorno' },
  { id: 'premio', nome: 'Premio', gusto: 'il mais', come: 'Lo decide un accordo dell\'azienda oppure il tuo contratto personale. Fatti scrivere quando scatta e come si calcola.', chiedi: 'se c\'è un premio, come si calcola e quando viene pagato' },
  { id: 'quattordici', nome: '14 mensilità', gusto: 'i pomodorini', come: 'Dipende dal contratto collettivo, non dal capo. Se cerchi lavoro, guardalo: a parità di paga mensile vale una mensilità in più.' },
  { id: 'riposo', nome: 'Ferie avanzate', gusto: 'la cipolla', come: 'Le ferie maturano ogni mese di lavoro. Se qui non ci sono, le hai finite oppure la busta non le scrive dove le cerco.' },
];
const PER_CONTRATTO = { pensione: 'pensione', sanita: 'sanita', casa: 'casa' };

// Per ogni ingrediente: 'si' se lo vedo nella busta, 'contratto' se il contratto lo prevede ma sulla busta non c'è, altrimenti 'no'.
export function ingredienti(s) {
  const voci = [...(s?.voci || []), ...(s?.fuori || [])], somma = ids => voci.filter(v => ids.includes(v.id)).reduce((t, v) => t + v.comp + v.tratt, 0);
  const schede = s?.ccnl && Object.hasOwn(CLAUSOLE, s.ccnl) ? CLAUSOLE[s.ccnl](s.livello) : [], minimo = sommaScritto(s?.scritto), sopra = Math.max(somma(['superminimo']), s?.mensile > 0 && minimo > 0 ? s.mensile - minimo : 0);
  const mens = CONTRATTI[s?.ccnl]?.paghe?.mensilita, giorni = (s?.ratei || []).reduce((t, x) => t + x.saldo, 0);
  const vede = {
    pasti: somma(['mensa']) > 0 && `Questo mese valgono ${euro(somma(['mensa']))}.`, piu: sopra > 1 && `Prendi ${euro(sopra)} al mese oltre al minimo.`,
    pensione: somma(['fondopensione', 'tfrfondo']) > 0 && `Questo mese ci sono andati ${euro(somma(['fondopensione', 'tfrfondo']))}.`, sanita: somma(['sanitaria']) > 0 && `La tua quota è ${euro(somma(['sanitaria']))} al mese. Usala: rimborsa visite e cure.`,
    casa: somma(['smart']) > 0 && 'Sulla busta ci sono ore lavorate da casa.', premio: somma(['premio']) > 0 && `Questo mese è di ${euro(somma(['premio']))}.`,
    quattordici: (somma(['quattordicesima']) > 0 || mens === 14) && 'Il tuo contratto paga 14 mensilità.', riposo: giorni > 0 && (s.ore ? `Hai ${(giorni / 8).toLocaleString('it-IT', { maximumFractionDigits: 1 })} ${Math.round(giorni / 0.8) === 10 ? 'giorno' : 'giorni'} di riposo da usare.` : 'Hai ferie o permessi da usare.'),
  };
  return INGREDIENTI.map(x => { const k = schede.find(c => c.id === PER_CONTRATTO[x.id]); return { ...x, stato: vede[x.id] ? 'si' : k ? 'contratto' : 'no', dice: vede[x.id] || (k ? k.testo[0] : x.come) }; });
}
export const nomePizza = n => (n <= 1 ? 'Marinara' : n <= 3 ? 'Margherita' : n <= 5 ? 'Quattro stagioni' : n <= 7 ? 'Capricciosa' : 'Con tutto sopra');
export const letteraPizza = voluti => `Buongiorno, vorrei qualche informazione sul mio rapporto di lavoro. Potete dirmi ${voluti.length > 1 ? `${voluti.slice(0, -1).map(x => x.chiedi).join('; ')}; e ${voluti.at(-1).chiedi}` : voluti[0].chiedi}? Grazie.`;
