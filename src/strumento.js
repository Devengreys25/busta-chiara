// Lo scheletro comune degli strumenti: risposta nel campo blu, domande sotto, spiegazione in fondo.
import { campoBlu, el, foglio } from './pezzi.js';
import { allineaPaga, altro, chiediPaga, chiudi, ridisegna } from './facile.js';
import { parla } from './pizzeria.js';
import { MESI } from './voci.js';

export const num = t => { const p = String(t).trim().replace(/[€%\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : 0; };
export const tondo = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('it-IT', { useGrouping: 'always' }) + ' €';
export const oggi = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const dataLunga = d => { const [a, m, g] = d.split('-'); return `${+g === 1 ? '1°' : +g} ${MESI[m - 1]} ${a}`; };
export const fra = (n, a, b) => n >= a && n <= b;

// `domande(c)` crea i campi; `conta()` torna { prima, grande, frase, esito }. Con `rifai` una scelta ridisegna anche le domande.
export function strumento(barra, piede, st, domande, conta, dato) {
  const titolo = el('h1', {}), lui = parla(''), risposta = el('div', { className: 'intro', ariaLive: 'polite' }, titolo, lui.nodo), esito = el('div', { className: 'esito' }), modulo = el('div', { className: 'blocco' });
  const aggiorna = () => {
    if ('ral' in st) allineaPaga(st);
    const r = conta();
    titolo.replaceChildren(...[el('span', { className: r.grande ? 'prima' : '' }, r.prima), r.grande && el('span', { className: 'importo' }, r.grande)].filter(Boolean)); lui.di(r.frase);
    esito.replaceChildren(...chiudi(r.esito || [], esito));
  };
  const cambia = (k, v, rifai) => { st[k] = v; if (rifai) disegna(); aggiorna(); };
  const c = {
    altro, paga: () => chiediPaga(st, () => aggiorna(), dato),
    testo: (nome, k, aiuto, esempio, prop = {}) => el('label', { className: 'campo' }, nome, el('input', { type: 'text', inputMode: 'decimal', value: st[k], placeholder: esempio || '', oninput: e => cambia(k, e.target.value), ...prop }), aiuto && el('small', {}, aiuto)),
    data: (nome, k, aiuto) => el('label', { className: 'campo' }, nome, el('input', { type: 'date', value: st[k], onchange: e => cambia(k, e.target.value) }), aiuto && el('small', {}, aiuto)),
    scelta: (nome, k, opzioni, aiuto, rifai) => el('label', { className: 'campo' }, nome, el('select', { onchange: e => cambia(k, e.target.value, rifai) }, opzioni.map(([v, t]) => el('option', { value: v, selected: String(v) === String(st[k]) }, t))), aiuto && el('small', {}, aiuto)),
    tasti: (nome, k, opzioni) => el('div', { className: 'paga' }, el('span', { className: 'domanda' }, nome), el('div', { className: 'scelte' }, opzioni.map(([v, t]) => el('button', { type: 'button', ariaPressed: String(st[k] === v), onclick: () => cambia(k, v, true) }, t)))),
    spunta: (nome, k, aiuto) => el('div', {}, el('label', { className: 'spunta' }, el('input', { type: 'checkbox', checked: st[k], onchange: e => cambia(k, e.target.checked) }), nome), aiuto && el('small', { className: 'tenue' }, aiuto)),
  };
  const disegna = () => ridisegna(modulo, domande(c));
  disegna(); aggiorna();
  return { conta: aggiorna, pagina: [campoBlu(barra(), risposta), foglio('affianca', modulo, esito, piede())], rifai: () => { disegna(); aggiorna(); } };
}
