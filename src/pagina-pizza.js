// La pizza per te: si toccano gli ingredienti e finiscono sulla pizza. Quelli che mancano diventano una domanda da mandare.
import { ingredienti, letteraPizza, nomePizza } from './ingredienti.js';
import { blocco, campoBlu, el, foglio } from './pezzi.js';
import { n, parla } from './pizzeria.js';

const p = (d, fill) => n('path', { d, fill }), c = (cx, cy, r, fill) => n('circle', { cx, cy, r, fill }), t = (d, stroke, w) => n('path', { d, stroke, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' });
// Ogni ingrediente disegnato attorno allo zero, largo circa 20.
export const FORMA = {
  pasti: () => [p('M-10 1C-10 -8 10 -8 10 1C10 4 5 3 3 3V8C3 10 -3 10 -3 8V3C-5 3 -10 4 -10 1Z', '#b98a5e'), p('M-7.500 0C-7 -5.500 7 -5.500 7.500 0C4 1.500 -4 1.500 -7.500 0Z', '#f3dfc0'), p('M-1.600 2H1.600V7.500H-1.600Z', '#f3dfc0')],
  piu: () => [p('M-11 0C-5 -8 6 -7 11 0C6 7 -5 7 -11 0Z', '#2c6b38'), p('M-11 0C-5 -8 6 -7 11 0Z', '#43894c')],
  pensione: () => [c(0, 0, 7.5, '#3b2430'), c(0, 0, 3, '#b9543c')],
  sanita: () => [t('M-8 3C-10 -5 -3 -8 0 -5C3 -8 10 -5 8 3C6 9 -6 9 -8 3Z', '#7fbf4f', 3.6)],
  casa: () => [c(0, 0, 9.5, '#8f2010'), c(0, 0, 8.3, '#b5361f'), ...[[-3, -3], [3, -2], [0, 3], [-4, 2], [4, 4]].map(([x, y]) => c(x, y, 1.1, '#f0b08c'))],
  premio: () => [[-6, -2], [0, -6], [5, 0], [-2, 4]].map(([x, y]) => [c(x, y, 3.4, '#c98f1a'), c(x, y - 0.5, 2.8, '#ffd84d')]),
  quattordici: () => [c(0, 0, 8, '#a82612'), c(0, 0, 7, '#ff6a4d'), ...[0, 120, 240].map(a => n('ellipse', { cx: 0, cy: -3.4, rx: 1.5, ry: 2.3, fill: '#ffd9a0', transform: `rotate(${a})` }))],
  riposo: () => [t('M-9 4A9 9 0 0 1 9 4', '#8d5aa8', 3), t('M-5 5A5 5 0 0 1 5 5', '#c9a0dc', 2.2)],
};
// Quaranta posti su tre giri; gli ingredienti si alternano, così ogni pizza è varia anche con pochi gusti.
export const POSTI = [[24, 5], [49, 14], [72.5, 21]].flatMap(([r, q], g) => Array.from({ length: q }, (_, i) => { const a = (i / q + g * 0.09) * 2 * Math.PI; return [r * Math.cos(a), r * Math.sin(a), (i * 67 + g * 40) % 360]; }));
const base = () => [n('ellipse', { cx: 1.5, cy: 5, rx: 104, ry: 103, fill: 'rgba(60,12,4,.42)' }), c(0, 0, 100, '#c47a33'), c(0, 0, 97.5, '#e2a257'), c(0, 0, 86, '#a82612'), c(0, 0, 84, '#d9412a'),
  ...[[-38, -40, 17], [30, -52, 14], [56, 8, 16], [8, 6, 18], [-55, 18, 14], [-18, 52, 16], [38, 50, 14]].map(([x, y, r]) => [n('ellipse', { cx: x, cy: y + 1.5, rx: r, ry: r * 0.82, fill: '#f0d3a4' }), n('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.82, fill: '#fff6e3' })])];
export const simbolo = id => n('svg', { viewBox: '-13 -13 26 26', 'aria-hidden': 'true', class: 'gusto' }, FORMA[id]());

export function paginaPizza({ barra, piede, s, copia }) {
  const tutti = ingredienti(s), sopra = new Set(tutti.filter(x => x.stato === 'si').map(x => x.id)), miei = new Set(sopra), voluti = new Set();
  const h = el('h1', {}), lui = parla(''), esito = el('div', { className: 'esito' }), condita = n('g', {});
  const svg = n('svg', { viewBox: '-112 -108 224 218', role: 'img', class: 'tutta' }, base(), condita);
  const tasti = tutti.map(x => { const b = el('button', { type: 'button', className: `ingrediente ${x.stato}`, onclick: () => tocca(x) }, simbolo(x.id), el('span', {}, el('b', {}, x.nome), el('small', {}))); b.dataset.id = x.id; return b; });
  function tocca(x) {
    if (!s) { sopra.has(x.id) ? sopra.delete(x.id) : sopra.add(x.id); lui.di(el('b', {}, `${x.nome}. `), sopra.has(x.id) ? `Aggiungo ${x.gusto}. ${x.come}` : `Tolgo ${x.gusto}.`); }
    else if (miei.has(x.id)) lui.di(el('b', {}, `${x.nome}: ce l'hai. `), x.dice);
    else if (!x.chiedi && x.stato === 'no') lui.di(el('b', {}, `${x.nome}. `), x.dice);
    else { const su = !sopra.has(x.id); su ? sopra.add(x.id) : sopra.delete(x.id); if (x.chiedi) su ? voluti.add(x.id) : voluti.delete(x.id); lui.di(el('b', {}, `${x.nome}. `), su ? `${x.stato === 'contratto' ? 'Il tuo contratto lo prevede. ' : ''}${x.dice}` : `Tolgo ${x.gusto}.`); }
    disegna(x.id);
  }
  function disegna(nuovo) {
    condita.replaceChildren(...POSTI.flatMap(([x, y, giro], i) => { const k = tutti[(i * 3 + Math.floor(i / 8)) % 8]; if (!sopra.has(k.id)) return []; const g = n('g', { class: k.id === nuovo ? 'cade' : '' }, FORMA[k.id]()); return [n('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro})` }, g)]; }));
    svg.setAttribute('aria-label', `La tua pizza: ${[...sopra].map(id => tutti.find(x => x.id === id).nome).join(', ') || 'solo pomodoro e mozzarella'}`);
    for (const b of tasti) { const x = tutti.find(k => k.id === b.dataset.id), su = sopra.has(x.id); b.ariaPressed = String(su); b.querySelector('small').textContent = miei.has(x.id) ? 'ce l\'hai' : su ? (s ? (x.chiedi ? 'da chiedere' : 'ti piacerebbe') : 'ce l\'hai') : x.stato === 'contratto' ? 'nel tuo contratto' : s && !x.chiedi ? (x.id === 'riposo' ? 'non le vedo' : 'non la vedo') : 'aggiungi'; }
    const q = s ? miei.size : sopra.size; h.replaceChildren(el('span', { className: 'prima' }, s ? 'La pizza che hai adesso è una' : 'La tua pizza è una'), el('span', { className: 'nome-pizza' }, nomePizza(q)));
    const chiedi = tutti.filter(x => (s ? voluti.has(x.id) : !sopra.has(x.id) && x.chiedi));
    esito.replaceChildren(...[chiedi.length > 0 && (s || sopra.size > 0) && el('div', { className: 'nota pronta' }, el('p', {}, s ? 'La domanda per l\'ufficio del personale, o per chi ti fa un\'offerta:' : 'Quello che manca puoi chiederlo così:'), el('blockquote', {}, letteraPizza(chiedi)), el('button', { onclick: e => copia(letteraPizza(chiedi), e.currentTarget) }, 'Copia la domanda')),
      blocco('Come si legge', el('p', {}, `Pomodoro e mozzarella sono la paga del contratto. Gli ingredienti sono quello che c'è in più. ${s ? 'Li ho trovati sulla tua busta: alcune cose, come l\'assistenza sanitaria pagata tutta dall\'azienda, possono esserci anche se la busta non le scrive.' : 'Aprendo una busta li trovo da solo.'}`))].filter(Boolean));
  }
  disegna(); lui.di(s ? `${miei.size === 1 ? 'Ho trovato un ingrediente' : miei.size ? `Ho trovato ${miei.size} ingredienti` : 'Per ora vedo solo la base'}. Tocca quelli che ti mancano: ti dico come averli.` : 'Tocca quello che hai, o quello che ti hanno promesso.');
  return [campoBlu(barra(), el('div', { className: 'intro tua' }, h, svg, lui.nodo)), foglio('stretto', el('div', { className: 'ingredienti' }, tasti), esito, piede())];
}
