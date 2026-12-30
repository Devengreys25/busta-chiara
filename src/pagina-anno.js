// La pagina con tante buste insieme: il totale, la pizza dell'anno, i mesi e una lettera sola.
import { annoIntero, elenco, letteraAnno } from './anno-intero.js';
import { netto } from './confronta.js';
import { euro } from './controlli.js';
import { blocco, campoBlu, colonne, el, foglio, pizza, riga } from './pezzi.js';
import { parla } from './pizzeria.js';
import { tondo } from './strumento.js';
import { MESI } from './voci.js';

export function paginaAnno({ barra, piede, copia, mesi, dettaglio, confronto, conguaglio }) {
  const r = annoIntero(mesi), n = r.mesi.length, lettera = letteraAnno(r), su = t => t[0].toUpperCase() + t.slice(1), quante = r.domande.length;
  const dico = quante ? el('b', {}, `${quante === 1 ? 'C\'è una cosa' : `Ci sono ${quante} cose`} da chiedere: la lettera è già scritta.`) : r.tornano ? el('b', {}, `Ho fatto ${r.tornano} controlli e tornano tutti.`) : '';
  return [campoBlu(barra(), el('div', { className: 'intro due-colonne' }, el('div', { className: 'intro', style: 'padding-top:0' }, el('h1', {}, el('span', { className: 'prima' }, `In ${n} mesi ti sono arrivati`), el('span', { className: 'importo' }, tondo(r.netto))), el('p', { className: 'frase' }, `Netti, ${r.periodo}. Avevi guadagnato ${tondo(r.lordo)} lordi.`)), r.parti ? pizza(r.parti, [dico, ' Tocca una fetta e ti dico chi l\'ha presa.'], { netto: r.netto, titolo: `Il conto di ${n} mesi` }) : parla(dico).nodo)),
    foglio('affianca',
      el('div', { style: 'display:grid;gap:2.7rem;align-content:start' },
        r.mancano.length > 0 && el('p', { className: 'nota' }, el('b', {}, `${r.mancano.length === 1 ? 'Manca' : 'Mancano'} ${elenco(r.mancano)}. `), 'Il totale è solo dei mesi che hai aperto.'),
        blocco('Mese per mese', colonne(r.mesi.map(s => ({ nome: MESI[s.mese - 1].slice(0, 3), valore: Math.max(0, netto(s)), testo: Math.round(netto(s)).toLocaleString('it-IT', { useGrouping: 'always' }) })), 'Netto mese per mese'),
          netto(r.alto) - netto(r.basso) > 1 && el('p', { className: 'tenue' }, `Il più ricco è ${r.nome(r.alto)}, il più magro ${r.nome(r.basso)}: ${euro(netto(r.alto) - netto(r.basso))} di differenza.`))),
      el('div', { style: 'display:grid;gap:2.7rem;align-content:start' },
        lettera && blocco('Una lettera sola', el('p', {}, 'Tutte le domande insieme, senza i tuoi dati. Una differenza non è per forza un errore: per questo si chiede.'),
          el('div', { className: 'righe' }, r.domande.map(d => riga(d.titolo, el('b', {}, d.mesi.length > 1 ? `${d.mesi.length} mesi` : d.mesi[0]), el('p', {}, d.testo), d.mesi.length > 1 && el('p', { className: 'tenue' }, `Succede a: ${elenco(d.mesi)}. I numeri sono di ${d.mesi.at(-1)}.`)))),
          el('div', { className: 'nota pronta' }, el('blockquote', { className: 'lettera' }, lettera), el('button', { onclick: e => copia(lettera, e.currentTarget) }, 'Copia la lettera'))),
        !lettera && r.tornano > 0 && blocco('Niente da chiedere', el('p', {}, `Ho fatto ${r.tornano} controlli su ${n} buste e tornano tutti. Alcune cose da un cedolino non si possono verificare: le trovi mese per mese.`)),
        el('div', { className: 'elenco' },
          r.mesi.at(-1).mese < 12 && el('button', { className: 'vai', onclick: () => conguaglio(r.mesi) }, el('span', {}, 'Quanto mi torna a fine anno?', el('small', {}, 'Con le buste che hai già aperto.'))),
          el('button', { className: 'vai', onclick: () => confronto(r.mesi) }, el('span', {}, 'Perché il netto è cambiato?', el('small', {}, 'Gli ultimi due mesi, uno accanto all\'altro.')))),
        blocco('Guarda un mese', el('div', { className: 'coppia' }, r.mesi.map(s => el('button', { onclick: () => dettaglio(s) }, su(r.nome(s))))))),
      piede())];
}
