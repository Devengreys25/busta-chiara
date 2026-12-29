// I mattoni della pagina. Tutto passa da textContent: niente HTML montato a mano.
import { GRUPPI } from './copia.js';
import { euro } from './controlli.js';

export function el(tag, prop = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(prop)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...figli.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false && f !== 0 && f !== ''));
  return e;
}
export const blocco = (titolo, ...x) => el('section', { className: 'blocco' }, titolo && el('h2', {}, titolo), x);
export const riga = (nome, valore, ...x) => el('details', {}, el('summary', {}, el('span', {}, nome), valore), x);
export const campoBlu = (barra, ...x) => el('header', { className: 'campo-blu' }, el('div', { className: 'dentro' }, barra, x));
export const foglio = (classe, ...x) => el('div', { className: 'foglio' }, el('div', { className: 'dentro ' + classe }, x));
export const marca = () => el('span', { className: 'marca' }, el('span', { className: 'segno', ariaHidden: 'true' }, el('i'), el('i'), el('i'), el('i')), 'Busta Chiara');

// I cento quadratini: ognuno è un euro su cento. Toccando un gruppo si accende e si spiega.
export function cento(parti, invito, conImporti) {
  const vive = parti.filter(p => p.euro > 0 && p.su100 > 0);
  const spiega = el('p', { className: 'spiega', ariaLive: 'polite' }, invito);
  const quadri = el('div', { className: 'quadri', role: 'img', ariaLabel: 'Su 100 euro: ' + vive.map(p => `${p.su100} ${GRUPPI[p.id].nome}`).join(', ') }, vive.flatMap(p => Array.from({ length: p.su100 }, () => el('i', { className: p.id }))));
  [...quadri.children].forEach((q, n) => { q.style.animationDelay = n * 5 + 'ms'; });
  let scelto = null;
  const gruppi = el('div', { className: 'gruppi' }, vive.map(p => el('button', { type: 'button', ariaPressed: 'false', onclick: e => {
    scelto = scelto === p.id ? null : p.id;
    for (const b of gruppi.children) b.ariaPressed = String(b === e.currentTarget && scelto !== null);
    for (const q of quadri.children) q.classList.toggle('spento', scelto !== null && !q.classList.contains(scelto));
    spiega.textContent = scelto ? `${conImporti ? euro(p.euro) + ' questo mese. ' : ''}${GRUPPI[p.id].spiega}` : invito;
  } }, el('i', { className: p.id }), GRUPPI[p.id].nome, el('b', {}, `${p.su100} €`))));
  return el('figure', { className: 'cento' }, quadri, gruppi, spiega);
}
