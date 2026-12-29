// «Da dove viene la tua paga»: un foglio con i pezzi raggruppati per chi li ha decisi. Si toccano.
import { euro } from './controlli.js';
import { GRUPPI_PAGA, domandaOrigine, pezziPaga } from './origine.js';
import { el } from './pezzi.js';
import { parla } from './pizzeria.js';

export function origine(s, copia) {
  const pezzi = pezziPaga(s); if (pezzi.length < 2) return null;
  const tot = s.mensile || pezzi.reduce((t, x) => t + x.euro, 0), inizio = 'La tua paga fissa è fatta a pezzi, e ognuno l\'ha deciso qualcuno. Toccane uno.', lui = parla(inizio), righe = []; let scelto = null;
  const domanda = domandaOrigine(pezzi);
  const gruppi = Object.entries(GRUPPI_PAGA).map(([g, [titolo, colore]]) => { const suoi = pezzi.filter(x => x.gruppo === g); return suoi.length > 0 && el('div', { className: 'origine' }, el('p', { className: 'da-chi' }, el('span', { style: `background:${colore}` }, titolo), el('b', {}, euro(suoi.reduce((t, x) => t + x.euro, 0)))),
    suoi.map(x => { const b = el('button', { type: 'button', className: 'contatore', ariaPressed: 'false', onclick: () => { scelto = scelto === x.id ? null : x.id; for (const r of righe) r.ariaPressed = String(r.dataset.id === scelto); if (scelto) lui.di(el('b', {}, `${x.nome}. `), x.testo); else lui.di(inizio); } }, el('i', { style: `background:${colore}` }), el('span', {}, el('b', {}, x.nome)), el('strong', {}, euro(x.euro))); b.dataset.id = x.id; righe.push(b); return b; })); });
  return el('div', { className: 'blocco' }, el('div', { className: 'sala tavolo' }, lui.nodo, el('div', { className: 'calendario foglio-origine' }, el('div', { className: 'barra-origine', ariaHidden: 'true' }, pezzi.map(x => el('i', { style: `flex:${x.euro} 0 0;background:${GRUPPI_PAGA[x.gruppo][1]}` }))), gruppi, el('p', { className: 'da-chi totale' }, el('span', {}, 'La tua paga di un mese'), el('b', {}, euro(tot))))),
    domanda && el('div', { className: 'nota pronta' }, el('p', {}, 'Per i pezzi che non vengono dal contratto nazionale:'), el('blockquote', {}, domanda), el('button', { onclick: e => copia(domanda, e.currentTarget) }, 'Copia la domanda')));
}
