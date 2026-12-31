// Il pizzaiolo che parla e i disegni dei riquadri. Fatti a mano, niente immagini.
import { el } from './pezzi.js';
import { GRUPPI } from './copia.js';
import { fette, stacca } from './pizza.js';

const S = 'http://www.w3.org/2000/svg';
export const n = (t, a = {}, ...f) => { const e = document.createElementNS(S, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...f.flat(Infinity).filter(Boolean)); return e; };
const p = (d, fill, a) => n('path', { d, fill, ...a }), o = (cx, cy, rx, ry, fill, a) => n('ellipse', { cx, cy, rx, ry, fill, ...a }), q = (x, y, width, height, fill, rx = 0, a) => n('rect', { x, y, width, height, rx, fill, ...a });
const tratto = (d, stroke, w) => p(d, 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

function viso() {
  return [
    p('M8 132C8 108 30 99 60 99S112 108 112 132Z', '#fff6e3'), p('M60 104 66 132H54Z', '#ecd3ab'),
    p('M47 84H73V101C73 108 47 108 47 101Z', '#d9946d'), p('M38 98C46 107 74 107 82 98L86 107C74 117 46 117 34 107Z', '#2c6b38'), p('M57 110 49 125 60 119 71 125 63 110Z', '#43894c'),
    o(33.5, 67, 5.5, 7.5, '#e09c76'), o(86.5, 67, 5.5, 7.5, '#e09c76'), p('M35 48H85V68C85 86 74 95 60 95S35 86 35 68Z', '#efb48f'),
    o(43, 75, 5.5, 4, '#e58a6c'), o(77, 75, 5.5, 4, '#e58a6c'),
    n('g', { class: 'occhi' }, o(49.5, 63, 3, 3.8, '#3a140c'), o(70.5, 63, 3, 3.8, '#3a140c')),
    n('g', { class: 'ciglia' }, tratto('M43.5 55.5Q49 51.5 54.5 54.5', '#3a140c', 3.2), tratto('M65.5 54.5Q71 51.5 76.5 55.5', '#3a140c', 3.2)),
    p('M52 84Q60 93 68 84Z', '#8f2010'),
    n('g', { class: 'baffi' }, p('M60 76C53 71 45 76 41 81C37 85 32 83 32 79C29 88 40 92 48 88C54 86 58 83 60 81C62 83 66 86 72 88C80 92 91 88 88 79C88 83 83 85 79 81C75 76 67 71 60 76Z', '#3a140c')),
    o(60, 72.5, 6, 5, '#e09c76'),
    p('M34 50C18 45 18 21 37 22C41 5 79 5 83 22C102 21 102 45 86 50Z', '#fff6e3'), p('M34 50C22 46 19 34 24 27C25 39 34 42 44 41S78 43 88 38C93 36 97 32 96 28C100 38 95 47 86 50Z', '#ecd3ab'), q(33, 43, 54, 11, '#fff6e3', 4), q(33, 51, 54, 3, '#ecd3ab', 1.5),
  ];
}
export const pizzaiolo = () => n('svg', { viewBox: '0 0 120 132', class: 'pizzaiolo', 'aria-hidden': 'true' }, viso());

// Il pizzaiolo con il fumetto. di(...) gli cambia la battuta.
export function parla(...inizio) {
  const chi = pizzaiolo(), fumetto = el('p', { className: 'spiega', ariaLive: 'polite' }, inizio);
  return { nodo: el('div', { className: 'parla' }, chi, fumetto), di: (...x) => {
    fumetto.replaceChildren(...x.flat().filter(Boolean)); chi.classList.remove('dice'); chi.getBoundingClientRect(); chi.classList.add('dice');
  } };
}

// Una scatola da asporto vista di lato, con la fettina disegnata davanti. Quella in cima resta socchiusa.
function scatola(x, y, w, h, aperta, col = ['#dcb27a', '#f3d9ab', '#b98a50']) {
  const m = x + w / 2, k = Math.min(1, h / 11);
  return n('g', { class: 'scatola' },
    aperta && [o(m, y + 1, w * 0.43, 4.2, '#e2a257'), o(m, y + 0.2, w * 0.36, 3, '#f8e6bd'), [-0.22, -0.06, 0.1, 0.24].map((d, i) => o(m + w * d, y - 0.4 + (i % 2), 2.4, 1.2, i === 2 ? '#43894c' : '#3b2430')), q(x - 1, y - 7.5, w + 2, 5, col[1], 1.5, { transform: `rotate(-9 ${x} ${y})` }), q(x - 1, y - 4, w + 2, 1.6, col[2], 0.8, { transform: `rotate(-9 ${x} ${y})` })],
    q(x, y, w, h, col[0], 1.8), q(x, y, w, h * 0.27, col[1], 1.5), q(x, y + h - 1.2, w, 1.2, col[2], 0.6),
    p(`M${m - 6 * k} ${y + h * 0.4}H${m + 6 * k}L${m} ${y + h * 0.9}Z`, '#bd2f18'), o(m, y + h * 0.55, 1.1 * k, 1.1 * k, '#ffd98a'));
}
// I disegni dei piatti nel riassunto.
const mini = (parti, x, y, r) => n('g', { transform: `translate(${x} ${y}) scale(${r / 100})` }, n('circle', { cx: 2, cy: 7, r: 104, fill: 'rgba(60,20,8,.25)' }), fette(parti).map(f => n('g', { transform: `translate(${stacca(f).join(' ')})` }, f.forme.map(s => p(s.d, s.c)))));
const fogliodi = (x, y, w, h, giro, ...dentro) => n('g', { transform: `rotate(${giro} ${x + w / 2} ${y + h / 2})` }, q(x + 2, y + 3, w, h, 'rgba(60,20,8,.25)', 3), q(x, y, w, h, '#fffdf8', 3), dentro);
const DISEGNI = {
  ral: () => [[1, 14], [2, 48], [4, 82]].flatMap(([k, x]) => Array.from({ length: k }, (_, i) => scatola(x, 76 - (i + 1) * 14, 32, 13, false))).concat(tratto('M18 40 42 26 60 30 96 6M96 6H85M96 6V17', '#3a140c', 4)),
};
Object.assign(DISEGNI, {
  // le scatole che metti da parte
  tfr: () => [scatola(26, 58, 68, 18), scatola(26, 40, 68, 18), scatola(26, 22, 68, 18, true)],
  // la bilancia: da una parte la tua paga, dall'altra il minimo
  giusto: () => [tratto('M60 10V72', '#3a140c', 4.5), tratto('M44 76H76', '#3a140c', 5), tratto('M24 22 96 14', '#3a140c', 4.5), tratto('M24 22 14 48M24 22 34 48M96 14 86 40M96 14 106 40', '#3a140c', 2.2), p('M8 48H40A16 13 0 0 1 8 48Z', '#a32812'), p('M80 40H112A16 13 0 0 1 80 40Z', '#a32812'), [[18, 44], [30, 44], [24, 38]].map(([x, y]) => o(x, y, 7, 3.6, '#ffd05c')), o(96, 36, 7, 3.6, '#ffd05c'), n('circle', { cx: 60, cy: 12, r: 5, fill: '#ffd05c' })],
  // una fetta che torna
  conguaglio: () => [mini([{ id: 'netto', su100: 82 }, { id: 'irpef', su100: 18 }], 44, 46, 32), tratto('M106 52C108 28 94 12 74 14', '#3a140c', 5), tratto('M83 5 73 14 83 24', '#3a140c', 5)],
  // l'orologio con un'ora in più
  ora: () => [n('circle', { cx: 54, cy: 43, r: 34, fill: 'rgba(60,20,8,.2)' }), n('circle', { cx: 53, cy: 40, r: 34, fill: '#e2a257' }), n('circle', { cx: 53, cy: 40, r: 27, fill: '#fffdf8' }), p('M53 40V13A27 27 0 0 1 76.400 26.500Z', '#d9432a'), tratto('M53 40V20M53 40 68 48', '#3a140c', 4.5), n('circle', { cx: 94, cy: 62, r: 14, fill: '#2c6b38' }), tratto('M94 55V69M87 62H101', '#fff6e3', 4)],
  // la macchina davanti alla casa
  rata: () => [p('M8 40 38 14 68 40Z', '#a32812', { stroke: '#a32812', 'stroke-width': 4, 'stroke-linejoin': 'round' }), q(14, 38, 48, 36, '#fffdf8', 2), q(22, 46, 12, 12, '#ffd05c', 1.5), o(70, 76, 46, 4, 'rgba(60,20,8,.2)'), p('M50 70V60Q50 55 56 54L64 42Q66 39 70 39H88Q92 39 95 42L103 53Q113 54 113 61V70Z', '#2c6b38'), p('M68 53 73 45H81V53ZM85 53V45H89L95 53Z', '#fffdf8'), n('circle', { cx: 66, cy: 70, r: 8, fill: '#3a140c' }), n('circle', { cx: 66, cy: 70, r: 3, fill: '#ecd3ab' }), n('circle', { cx: 98, cy: 70, r: 8, fill: '#3a140c' }), n('circle', { cx: 98, cy: 70, r: 3, fill: '#ecd3ab' }), o(110, 60, 2.4, 3, '#ffd05c')],
  // la pizza in tre: metà, una fetta grande, una da parte
  dividi: () => [mini([{ id: 'netto', su100: 50 }, { id: 'irpef', su100: 30 }, { id: 'contributi', su100: 20 }], 60, 46, 34)],
  // i gradini del contratto, e tu a metà
  livelli: () => [[8, 62, 16], [30, 48, 30], [52, 34, 44], [74, 20, 58], [96, 6, 72]].map(([x, y, h], i) => q(x, y, 19, h, i === 2 ? '#d9432a' : '#fffdf8', 2)).concat(n('circle', { cx: 61.5, cy: 14, r: 7, fill: '#efb48f' }), p('M54 8C53 2 70 2 69 8L68 11H55Z', '#fff6e3'), p('M52 34C52 24 71 24 71 34Z', '#2c6b38')),
});
// Le icone della barra in basso: un tratto solo, del colore del testo.
const ICONE = {
  riassunto: ['M4 6.500C9 3.300 15 3.300 20 6.500L12 21Z', 'M6.300 10.200C10 8.200 14 8.200 17.700 10.200'], righe: ['M6 3H18V21L15 19 12 21 9 19 6 21Z', 'M9 8H15M9 12H15'], controlli: ['M12 3 20 6V11.500C20 16.500 16.500 19.500 12 21 7.500 19.500 4 16.500 4 11.500V6Z', 'M8.500 11.800 11 14.300 15.500 9.500'],
  contratto: ['M12 6.500C9.500 4.500 6.500 4.200 3.500 4.500V18.500C6.500 18.200 9.500 18.500 12 20.500 14.500 18.500 17.500 18.200 20.500 18.500V4.500C17.500 4.200 14.500 4.500 12 6.500Z', 'M12 6.500V20.500'], stime: ['M4 19.500H20', 'M7 16V12M12 16V8.500M17 16V5'], domande: ['M4 4.500H20V16.500H12.500L8 20.500V16.500H4Z', 'M10 8.800A2 2 0 1 1 12 11.100V11.700M12 13.900V14'],
};
export const icona = id => n('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'icona', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ICONE[id].map(d => n('path', { d })));
const disegno = id => n('svg', { viewBox: '0 0 120 84', 'aria-hidden': 'true', class: 'disegno' }, DISEGNI[id]());
// Un piatto: disegno, titolo e una riga. Con `file` diventa un selettore di PDF.
export function piatto({ id, titolo, sotto, fa, file }) {
  const x = [disegno(id), el('b', {}, titolo), el('small', {}, sotto)];
  return file ? el('label', { className: `piattino ${id} scegli` }, x, el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, onchange: e => file([...e.target.files]) })) : el('button', { className: `piattino ${id}`, onclick: fa }, x);
}
export const annuncio = ({ tono, titolo, sotto, fa }) => el('button', { className: `annuncio ${tono}`, onclick: fa }, pizzaiolo(), el('span', {}, el('b', {}, titolo), el('small', {}, sotto)));
