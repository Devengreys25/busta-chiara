// Un fac-simile di cedolino con i numeri letti: serve a orientarsi, non a sostituire quello vero.
// Nome, codice fiscale e azienda non li abbiamo e non li chiediamo: al loro posto c'è la nostra trama.
import { CONTRATTI } from './contratti.js';
import { giroContabile } from './controlli.js';
import { campoBlu, el, foglio } from './pezzi.js';
import { parla } from './pizzeria.js';
import { MESI, PER_ID, RATEI } from './voci.js';

const n2 = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
const maiuscola = t => t[0].toUpperCase() + t.slice(1);

export function paginaFacsimile({ barra, piede, s, indietro, esempio }) {
  const c = s.campi, lui = parla('Tocca una parte del foglio e ti dico cos\'è.');
  const accendi = (nodo, titolo, testo) => { for (const x of carta.querySelectorAll('.accesa')) x.classList.remove('accesa'); nodo.classList.add('accesa'); lui.di(el('b', {}, `${titolo}. `), testo); };
  let numero = 0;
  const parte = (titolo, testo, ...x) => { const n = ++numero, sez = el('section', {}, el('button', { type: 'button', className: 'capo', onclick: () => accendi(sez, titolo, testo) }, el('i', {}, String(n)), titolo), x); return sez; };
  const casella = (nome, valore) => el('div', {}, el('small', {}, nome), valore === null ? el('span', { className: 'coperto', role: 'img', ariaLabel: 'coperto' }) : el('b', {}, valore));
  const caselle = (...x) => el('div', { className: 'caselle' }, x.filter(Boolean).map(([n, v]) => casella(n, v)));
  const cifre = (...x) => caselle(...x.map(([n, v]) => v !== undefined && v !== null && [n, n2(v)]));
  const riga = v => { const x = PER_ID[v.id], b = el('button', { type: 'button', className: 'voce', onclick: () => accendi(b, x?.nome || 'Voce che non conosco', x?.spiega || 'Questa riga non l\'ho capita: il testo è rimasto coperto. Cercala sul tuo foglio da questo importo.') }, el('span', {}, x?.nome || 'Voce non riconosciuta'), el('span', {}, v.comp ? n2(v.comp) : ''), el('span', {}, v.tratt ? n2(v.tratt) : '')); return b; };
  const ivs = s.voci.filter(v => ['ivs', 'ivs1'].includes(v.id)).reduce((t, v) => t + v.tratt, 0), netta = c.irpefNetta ?? s.voci.find(v => v.id === 'irpef')?.tratt, f = x => x.toLocaleString('it-IT', { maximumFractionDigits: 2 });
  const comp = c.totComp ?? s.voci.reduce((t, v) => t + v.comp, 0), tratt = c.totTratt ?? s.voci.reduce((t, v) => t + v.tratt, 0), giro = giroContabile(s) > 0;

  const carta = el('div', { className: 'cedolino' }, el('span', { className: 'timbro', ariaHidden: 'true' }, 'FAC-SIMILE'),
    parte('Chi paga e chi lavora', 'Controlla nome, codice fiscale, contratto e livello. Il livello decide la tua paga minima: è la cosa più importante qui sopra.',
      caselle(['Azienda', null], ['Dipendente', null], ['Codice fiscale', null], ['Mese', s.mese ? `${maiuscola(MESI[s.mese - 1])} ${s.anno || ''}` : '—'], ['Contratto', s.ccnl ? `${s.ccnl}${CONTRATTI[s.ccnl]?.nome ? `, ${CONTRATTI[s.ccnl].nome}` : ''}` : '—'], ['Livello', s.livello ? s.livello.toUpperCase() : '—'], ['Qualifica', s.qualifica ? maiuscola(s.qualifica) : '—'])),
    parte('Le voci del mese', `Il cuore del foglio. A sinistra quello che guadagni, a destra quello che ti tolgono. Tocca una riga per sapere cos'è.${giro ? ' Alcune righe compaiono da tutte e due le parti e si annullano: è normale.' : ''}`,
      el('div', { className: 'voce testata', ariaHidden: 'true' }, el('span', {}, 'Voce'), el('span', {}, 'Competenze'), el('span', {}, 'Trattenute')), s.voci.map(riga)),
    (c.impPrev || ivs > 0) && parte('Contributi INPS', 'L\'imponibile INPS è la parte di paga su cui si calcolano i contributi. Circa il 9% lo metti tu e va alla tua pensione.', cifre(['Imponibile INPS', c.impPrev], ['Contributi tolti', ivs || undefined])),
    (c.impFisc || c.irpefLorda) && parte('Tasse', 'Tolti i contributi resta l\'imponibile fiscale. Ci si calcola l\'IRPEF lorda, poi si tolgono gli sconti, che si chiamano detrazioni. Quella che paghi è la netta.', cifre(['Imponibile fiscale', c.impFisc], ['IRPEF lorda', c.irpefLorda], ['Detrazione lavoro', c.detrLav], ['Altra detrazione', c.ultDetr], ['Per familiari', c.detrFam], ['IRPEF netta', netta])),
    s.ratei?.length > 0 && parte('Ferie e permessi', `Il contatore del tuo riposo. Maturate: guadagnate quest'anno. Godute: già usate. Saldo: quelle che ti restano. ${s.ore ? 'Sono in ore: diviso 8 fanno i giorni.' : 'Guarda se sono ore o giorni.'}`,
      el('div', { className: 'voce rateo testata' }, ['', 'Prima', 'Maturate', 'Godute', 'Saldo'].map(t => el('span', {}, t))), s.ratei.map(r => el('div', { className: 'voce rateo' }, [RATEI.find(x => x.id === r.id).nome, f(r.residuo), f(r.maturato), f(r.goduto), f(r.saldo)].map(t => el('span', {}, t))))),
    parte('Il totale', 'Competenze meno trattenute: quello che resta è il netto, cioè i soldi che arrivano sul conto. Guarda che il bonifico sia uguale.', cifre(['Totale competenze', comp], ['Totale trattenute', tratt]), el('div', { className: 'nettone' }, el('span', {}, 'Netto in busta'), el('b', {}, `${n2(c.netto ?? comp - tratt)} €`))));
  return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, 'La busta, pezzo per pezzo'), esempio && el('p', { className: 'tenue' }, 'Esempio: numeri inventati.'), indietro && el('div', { className: 'azioni' }, el('button', { onclick: indietro }, 'Torna al riassunto')))),
    foglio('stretto facsimile', carta, el('div', { className: 'segue' }, lui.nodo), el('p', { className: 'tenue' }, 'È un disegno per capire, non un documento: non vale come busta paga. Il tuo foglio può avere le parti in un altro ordine, ma ci sono quasi sempre tutte.'), piede())];
}
