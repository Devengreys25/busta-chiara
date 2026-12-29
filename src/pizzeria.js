// La pizzeria: il pizzaiolo che parla e la cucina dove finiscono le fette. Disegni fatti a mano, niente immagini.
// Nella cucina si conta: ogni ciocco, pizza da parte, lampione o moneta è un euro su 100 guadagnati.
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

const DICE = {
  netto: k => `La pizza è tua: ${k} € su 100 arrivano sul conto.`,
  irpef: k => `${k} ${k === 1 ? 'ciocco' : 'ciocchi'} di legna: le tasse. Tengono acceso il forno di tutti, cioè ospedali, scuole e strade.`,
  contributi: k => `${k} ${k === 1 ? 'pizza d\'asporto messa' : 'pizze d\'asporto messe'} da parte: i contributi. Le ritrovi con la pensione, e l\'azienda ne aggiunge altre.`,
  addizionali: k => `${k} ${k === 1 ? 'lampione acceso' : 'lampioni accesi'} fuori dalla finestra: Regione e Comune, per i servizi di dove abiti.`,
  altre: k => `${k} ${k === 1 ? 'moneta' : 'monete'} nel barattolo: quote, rate, mensa e altro. Le trovi una per una in «La busta».`,
};
const POSTI = { irpef: [34, 14.5], addizionali: [82.5, 20.5], contributi: [82.5, 32], netto: [42, 93], altre: [84.5, 93] };

// Una scatola da asporto vista di lato, con la fettina disegnata davanti. Quella in cima resta socchiusa.
function scatola(x, y, w, h, aperta, col = ['#dcb27a', '#f3d9ab', '#b98a50']) {
  const m = x + w / 2, k = Math.min(1, h / 11);
  return n('g', { class: 'scatola' },
    aperta && [o(m, y + 1, w * 0.43, 4.2, '#e2a257'), o(m, y + 0.2, w * 0.36, 3, '#f8e6bd'), [-0.22, -0.06, 0.1, 0.24].map((d, i) => o(m + w * d, y - 0.4 + (i % 2), 2.4, 1.2, i === 2 ? '#43894c' : '#3b2430')), q(x - 1, y - 7.5, w + 2, 5, col[1], 1.5, { transform: `rotate(-9 ${x} ${y})` }), q(x - 1, y - 4, w + 2, 1.6, col[2], 0.8, { transform: `rotate(-9 ${x} ${y})` })],
    q(x, y, w, h, col[0], 1.8), q(x, y, w, h * 0.27, col[1], 1.5), q(x, y + h - 1.2, w, 1.2, col[2], 0.6),
    p(`M${m - 6 * k} ${y + h * 0.4}H${m + 6 * k}L${m} ${y + h * 0.9}Z`, '#bd2f18'), o(m, y + h * 0.55, 1.1 * k, 1.1 * k, '#ffd98a'));
}
// 33 scatole: quante ne metti tu e quante gli altri.
export function pilaScatole(tue, tutte) {
  const col = 6, righe = Math.ceil(tutte / col), H = righe * 17 + 14;
  return n('svg', { viewBox: `0 0 340 ${H}`, role: 'img', 'aria-label': `${tue} scatole tue su ${tutte}` }, q(0, H - 6, 340, 6, 'var(--banco)'),
    Array.from({ length: tutte }, (_, i) => scatola(8 + (i % col) * 55, H - 6 - (Math.floor(i / col) + 1) * 17 + 1, 49, 16, false, i < tue ? undefined : ['#8fae86', '#c3d6b4', '#6c8d66'])));
}

// parti: [{ id, su100 }], già arrotondate a 100.
export function cucina(parti, inizio, dettagli = {}) {
  const di = id => Math.max(0, Math.round(parti.find(x => x.id === id)?.su100 || 0));
  const tasse = di('irpef'), daParte = Math.min(16, di('contributi')), luci = Math.min(6, di('addizionali')), monete = Math.min(24, di('altre'));
  const f = 0.75 + Math.min(1, tasse / 25) * 0.5;   // più tasse, più fiamma
  const fiamma = (x, k, dopo) => n('g', { transform: `translate(${x} 168) scale(${k * f})` }, n('g', { class: 'fiamma ' + dopo },
    p('M0 0C-20 0-21-20-10-33C-9-25-4-25-5-33C-6-46 2-54 7-62C6-48 21-38 20-19C20-6 12 0 0 0Z', '#e4501f'), p('M0 0C-15 0-16-15-8-26C-6-19-2-20-2-27C-2-36 3-42 6-48C6-36 16-29 15-15C15-5 9 0 0 0Z', '#fb9a2e'), p('M1 0C-9 0-11-10-4-17C-2-12 1-15 2-25C9-18 12-13 11-7C10-3 7 0 1 0Z', '#ffe58f')));
  const mattoni = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 11; c++) mattoni.push(q(8 + c * 22 - (r % 2) * 11, 26 + r * 14, 20, 12, ['#d2694a', '#c65b3e', '#dd7c5b', '#cc6244'][(r * 5 + c * 3) % 4], 2.5));
  const arco = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 + i / 10), x = 124 + Math.cos(a) * 76, y = 160 + Math.sin(a) * 68; return q(x - 8, y - 11, 16, 22, i % 2 ? '#f6dcae' : '#eccb94', 3, { transform: `rotate(${(a * 180 / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})` }); });
  const legna = [];
  for (let i = 0, fila = 0, posto = 0; i < Math.min(tasse, 45); i++) { const passo = tasse > 28 ? 14.5 : 18, r = passo / 2 - 0.6, quanti = Math.floor(172 / passo) - (fila % 2), x = 124 - (quanti - 1) * passo / 2 + posto * passo, y = 262 - r - fila * passo * 0.87; legna.push(o(x, y, r, r, '#7a4424'), o(x, y, r * 0.76, r * 0.76, '#f0bd78'), o(x, y, r * 0.44, r * 0.44, '#dc9a50'), o(x, y, r * 0.2, r * 0.2, '#f0bd78')); if (++posto === quanti) { posto = 0; fila++; } }
  const passo = Math.min(11.6, 97 / Math.max(1, daParte));
  const piastrelle = Array.from({ length: 19 }, (_, i) => q(i * 20 - 1, 0, 1.6, 266, 'var(--fuga)')).concat(Array.from({ length: 14 }, (_, i) => q(0, i * 20 - 6, 360, 1.6, 'var(--fuga)')));
  const cosa = (id, ...x) => { const g = n('g', { class: 'cosa ' + id }, x); if (di(id)) { g.classList.add('viva'); g.addEventListener('click', () => scegli(id)); } return g; };
  const tua = fette([{ id: 'netto', su100: 100 }])[0].forme.map(x => p(x.d, x.c));
  const svg = n('svg', { viewBox: '0 0 360 424', role: 'img', 'aria-label': `La cucina, su 100 euro guadagnati: ${parti.filter(x => di(x.id)).map(x => `${GRUPPI[x.id].nome} ${di(x.id)}`).join(', ')}` },
    n('defs', {}, n('clipPath', { id: 'cupola' }, p('M10 180V130C10 62 62 24 124 24S238 62 238 130V180Z')), n('clipPath', { id: 'bocca' }, p('M58 172V152C58 116 88 100 124 100S190 116 190 152V172Z')),
      n('radialGradient', { id: 'brace', cx: '50%', cy: '100%', r: '95%' }, n('stop', { offset: '0', 'stop-color': '#ff9a3a' }), n('stop', { offset: '.5', 'stop-color': '#a83412' }), n('stop', { offset: '1', 'stop-color': '#2a0f08' })),
      n('linearGradient', { id: 'sera', x2: '0', y2: '1' }, n('stop', { offset: '0', 'stop-color': '#2f3566' }), n('stop', { offset: '1', 'stop-color': '#c86a5a' }))),
    piastrelle,
    // il forno: la legna delle tasse sotto, il fuoco sopra
    cosa('irpef', q(102, 0, 44, 40, '#b5523a'), n('g', { 'clip-path': 'url(#cupola)' }, q(0, 20, 250, 170, '#f0b08c'), mattoni), arco,
      p('M58 172V152C58 116 88 100 124 100S190 116 190 152V172Z', tasse ? 'url(#brace)' : '#2a0f08'),
      n('g', { 'clip-path': 'url(#bocca)' }, tasse > 0 && [fiamma(88, 0.75, 'b'), fiamma(161, 0.7, 'c'), fiamma(104, 0.95, 'c'), fiamma(145, 0.9, 'b'), fiamma(124, 1.12, 'a'), [[96, 'b'], [131, 'a'], [152, 'c']].map(([x, k]) => n('circle', { cx: x, cy: 128, r: 1.7, fill: '#ffd98a', class: 'scintilla ' + k }))],
        tasse > 0 && [q(76, 161, 58, 11, '#6b3518', 5.5, { transform: 'rotate(-5 105 166)' }), q(114, 161, 58, 11, '#83441f', 5.5, { transform: 'rotate(6 143 166)' }), o(172, 167.5, 4.6, 4.6, '#f0bd78'), o(77, 169, 4.6, 4.6, '#f0bd78')]),
      q(2, 172, 244, 13, '#fff0d0', 4), q(2, 181, 244, 4, '#dcb987', 2), q(10, 185, 228, 81, '#c65b3e'), p('M30 266V212C30 198 40 191 54 191H194C208 191 218 198 218 212V266Z', '#42160b'), legna),
    // la finestra: i lampioni di dove abiti
    cosa('addizionali', q(254, 8, 86, 72, '#fff0d0', 5), q(260, 14, 74, 60, 'url(#sera)', 2), !luci && [n('circle', { cx: 274, cy: 27, r: 6, fill: '#fff0d0' }), n('circle', { cx: 277, cy: 25, r: 5.4, fill: '#393a68' })],
      p('M260 74V56H270V48H284V60H296V52H308V44H322V57H334V74Z', '#241f45'), [[264, 60], [274, 53], [278, 59], [300, 57], [312, 49], [316, 55], [327, 62]].map(([x, y]) => q(x, y, 3, 3.6, '#ffd98a', 0.5)),
      Array.from({ length: luci }, (_, i) => { const x = 297 + (i - (luci - 1) / 2) * Math.min(24, 62 / luci); return [n('circle', { cx: x, cy: 31, r: 10, fill: '#ffe08a', opacity: 0.35, class: 'alone' }), q(x - 1.1, 33, 2.2, 41, '#120f28'), n('circle', { cx: x, cy: 31, r: 5, fill: '#fff3c4' })]; })),
    // le pizze d'asporto messe da parte
    cosa('contributi', Array.from({ length: daParte }, (_, i) => scatola(258 + (i * 7 % 5) - 2, 266 - (i + 1) * passo, 82, passo - 0.5, i === daParte - 1))),
    // il banco, con la tua pizza
    q(0, 266, 360, 12, '#fff0d0'), q(0, 276, 360, 4, '#dcb987'), q(0, 280, 360, 144, 'var(--banco)'), [306, 338, 372, 404].map(y => q(0, y, 360, 1.6, 'rgba(60,20,8,.13)')),
    o(152, 344, 132, 50, 'rgba(60,20,8,.28)'),
    cosa('netto', q(262, 326, 92, 15, '#c98f55', 7.5, { transform: 'rotate(-9 262 333)' }), o(150, 334, 130, 55, '#a96c36'), o(150, 330, 130, 55, '#dba566'), o(150, 332, 112, 46, '#8a5a2c'),
      n('g', { transform: 'translate(150 325) scale(1.1 .47)' }, tua),
      [[112, 'a'], [150, 'b'], [186, 'c']].map(([x, k]) => tratto(`M${x} 300C${x - 9} 290 ${x + 9} 283 ${x} 272S${x + 7} 256 ${x} 247`, '#fff6e3', 4.5)).map((e, i) => { e.setAttribute('class', 'fumo ' + 'abc'[i]); return e; })),
    // il barattolo delle altre voci
    monete > 0 && cosa('altre', o(325, 366, 24, 6, 'rgba(60,20,8,.28)'), q(303, 312, 44, 53, '#fff6e3', 8, { opacity: 0.45 }), Array.from({ length: monete }, (_, i) => [o(313 + (i % 3) * 12, 360.5 - Math.floor(i / 3) * 5.2, 6, 2.9, '#a8701a'), o(313 + (i % 3) * 12, 359.2 - Math.floor(i / 3) * 5.2, 6, 2.9, '#f7cd5c')]), q(301, 306, 48, 9, '#bd2f18', 4), q(308, 319, 4, 26, '#fff', 2, { opacity: 0.6 })));
  const nota = parla(inizio), tasti = [], porta = el('div', { className: 'porta' });
  let scelto = null;
  function scegli(id) {
    scelto = scelto === id ? null : id;
    for (const y of tasti) y.ariaPressed = String(y.dataset.id === scelto);
    svg.classList.toggle('scelta', !!scelto);
    for (const g of svg.querySelectorAll('.cosa')) g.classList.toggle('questa', !!scelto && g.classList.contains(scelto));
    nota.di(scelto ? DICE[scelto](di(scelto)) : inizio);
    porta.replaceChildren(...(dettagli[scelto] ? [el('button', { className: 'vai', onclick: dettagli[scelto][1] }, el('span', {}, dettagli[scelto][0]))] : []));
  }
  for (const x of parti) { const k = di(x.id); if (!k || !POSTI[x.id]) continue; const [l, t] = POSTI[x.id];
    const b = el('button', { type: 'button', className: 'targa', ariaPressed: 'false', style: `left:${l}%;top:${t}%`, onclick: () => scegli(x.id) }, x.id === 'addizionali' ? 'Comune' : GRUPPI[x.id].nome, ' ', el('b', {}, `${k} €`)); b.dataset.id = x.id; tasti.push(b); }
  return el('figure', { className: 'sala cucina' }, el('div', { className: 'scena' }, svg, tasti), nota.nodo, porta);
}

// I disegni dei piatti nel riassunto.
const mini = (parti, x, y, r) => n('g', { transform: `translate(${x} ${y}) scale(${r / 100})` }, n('circle', { cx: 2, cy: 7, r: 104, fill: 'rgba(60,20,8,.25)' }), fette(parti).map(f => n('g', { transform: `translate(${stacca(f).join(' ')})` }, f.forme.map(s => p(s.d, s.c)))));
const fogliodi = (x, y, w, h, giro, ...dentro) => n('g', { transform: `rotate(${giro} ${x + w / 2} ${y + h / 2})` }, q(x + 2, y + 3, w, h, 'rgba(60,20,8,.25)', 3), q(x, y, w, h, '#fffdf8', 3), dentro);
const DISEGNI = {
  ral: () => [[1, 14], [2, 48], [4, 82]].flatMap(([k, x]) => Array.from({ length: k }, (_, i) => scatola(x, 76 - (i + 1) * 14, 32, 13, false))).concat(tratto('M18 40 42 26 60 30 96 6M96 6H85M96 6V17', '#3a140c', 4)),
  pezzi: () => [fogliodi(34, 4, 54, 74, -5, q(40, 11, 26, 5, '#a32812', 1.5), [24, 34, 44, 54].map(y => [q(40, y, 24, 3.4, '#cdb8a6', 1.5), q(70, y, 12, 3.4, '#8f7564', 1.5)]), q(40, 64, 42, 8, '#ffe7b8', 1.5)), [[30, 20, '1'], [92, 38, '2'], [34, 64, '3']].map(([x, y, t]) => [n('circle', { cx: x, cy: y, r: 9.5, fill: '#a32812' }), n('text', { x, y: y + 4.6, 'text-anchor': 'middle', fill: '#fff6e3', 'font-size': 13, 'font-weight': 800 }, t)])],
  semplice: () => fogliodi(32, 3, 56, 76, 4, mini([{ id: 'netto', su100: 72 }, { id: 'contributi', su100: 10 }, { id: 'irpef', su100: 18 }], 60, 32, 21), q(42, 61, 36, 5, '#3a140c', 2), q(48, 70, 24, 3.6, '#cdb8a6', 1.5)),
  mesi: () => [mini([{ id: 'netto', su100: 66 }, { id: 'contributi', su100: 10 }, { id: 'irpef', su100: 24 }], 36, 40, 30), mini([{ id: 'netto', su100: 80 }, { id: 'contributi', su100: 9 }, { id: 'irpef', su100: 11 }], 86, 46, 30)],
};
Object.assign(DISEGNI, {
  // la tua pizzeria: tenda a righe, porta e vetrina
  piva: () => [q(22, 34, 76, 44, '#fffdf8', 2), q(30, 48, 18, 30, '#7d4a26', 2), n('circle', { cx: 44, cy: 64, r: 1.8, fill: '#ffd05c' }), q(56, 48, 34, 20, '#cfe3da', 2), mini([{ id: 'netto', su100: 84 }, { id: 'irpef', su100: 16 }], 73, 58, 8), [0, 1, 2, 3, 4, 5].map(i => p(`M${18 + i * 14} 14H${32 + i * 14}V34A7 7 0 0 1 ${18 + i * 14} 34Z`, i % 2 ? '#fff6e3' : '#a32812')), q(36, 4, 48, 10, '#3a140c', 2)],
  // due proposte affiancate
  offerte: () => [fogliodi(12, 10, 44, 60, -6, q(19, 20, 30, 5, '#a32812', 1.5), [32, 41, 50].map(y => q(19, y, 24, 3.4, '#cdb8a6', 1.5))), fogliodi(64, 8, 44, 60, 6, q(71, 18, 30, 5, '#2c6b38', 1.5), [30, 39, 48].map(y => q(71, y, 24, 3.4, '#cdb8a6', 1.5))), n('circle', { cx: 60, cy: 66, r: 14, fill: '#3a140c' }), n('text', { x: 60, y: 73, 'text-anchor': 'middle', fill: '#fff6e3', 'font-size': 20, 'font-weight': 800 }, '?')],
  // la bilancia: da una parte la tua paga, dall'altra il minimo
  giusto: () => [tratto('M60 10V72', '#3a140c', 4.5), tratto('M44 76H76', '#3a140c', 5), tratto('M24 22 96 14', '#3a140c', 4.5), tratto('M24 22 14 48M24 22 34 48M96 14 86 40M96 14 106 40', '#3a140c', 2.2), p('M8 48H40A16 13 0 0 1 8 48Z', '#a32812'), p('M80 40H112A16 13 0 0 1 80 40Z', '#a32812'), [[18, 44], [30, 44], [24, 38]].map(([x, y]) => o(x, y, 7, 3.6, '#ffd05c')), o(96, 36, 7, 3.6, '#ffd05c'), n('circle', { cx: 60, cy: 12, r: 5, fill: '#ffd05c' })],
  // una fetta che torna
  conguaglio: () => [mini([{ id: 'netto', su100: 82 }, { id: 'irpef', su100: 18 }], 44, 46, 32), tratto('M106 52C108 28 94 12 74 14', '#3a140c', 5), tratto('M83 5 73 14 83 24', '#3a140c', 5)],
  // l'orologio con un'ora in più
  ora: () => [n('circle', { cx: 54, cy: 43, r: 34, fill: 'rgba(60,20,8,.2)' }), n('circle', { cx: 53, cy: 40, r: 34, fill: '#e2a257' }), n('circle', { cx: 53, cy: 40, r: 27, fill: '#fffdf8' }), p('M53 40V13A27 27 0 0 1 76.400 26.500Z', '#d9432a'), tratto('M53 40V20M53 40 68 48', '#3a140c', 4.5), n('circle', { cx: 94, cy: 62, r: 14, fill: '#2c6b38' }), tratto('M94 55V69M87 62H101', '#fff6e3', 4)],
  // i gradini del contratto, e tu a metà
  livelli: () => [[8, 62, 16], [30, 48, 30], [52, 34, 44], [74, 20, 58], [96, 6, 72]].map(([x, y, h], i) => q(x, y, 19, h, i === 2 ? '#d9432a' : '#fffdf8', 2)).concat(n('circle', { cx: 61.5, cy: 14, r: 7, fill: '#efb48f' }), p('M54 8C53 2 70 2 69 8L68 11H55Z', '#fff6e3'), p('M52 34C52 24 71 24 71 34Z', '#2c6b38')),
  // due torte a strati: la base e il basilico sopra
  superminimo: () => [q(16, 40, 36, 38, '#e2a257', 3), q(16, 20, 36, 20, '#2c6b38', 3), q(68, 28, 36, 50, '#e2a257', 3), q(68, 20, 36, 8, '#2c6b38', 2), tratto('M8 78H112', '#3a140c', 3.5), tratto('M57 48 63 54 57 60', '#3a140c', 3.5)],
  // la busta che deve ancora arrivare
  simula: () => [q(20, 24, 80, 52, 'rgba(60,20,8,.2)', 4), q(18, 20, 80, 52, '#fffdf8', 4), q(34, 6, 48, 44, '#fff0d0', 2), q(41, 13, 26, 4, '#a32812', 1.5), q(41, 21, 34, 3.4, '#cdb8a6', 1.5), q(41, 28, 34, 3.4, '#cdb8a6', 1.5), p('M18 28 58 54 98 28V68A4 4 0 0 1 94 72H22A4 4 0 0 1 18 68Z', '#f4dfb0'), n('circle', { cx: 94, cy: 22, r: 13, fill: '#3a140c' }), n('text', { x: 94, y: 28.5, 'text-anchor': 'middle', fill: '#fff6e3', 'font-size': 18, 'font-weight': 800 }, '?')],
  // la porta e lo scatolone
  uscita: () => [q(20, 4, 44, 74, '#7d4a26', 3), q(26, 10, 32, 68, '#ffd98a', 1), p('M26 10 46 16V84L26 78Z', '#a32812'), n('circle', { cx: 41, cy: 49, r: 2.200, fill: '#ffd05c' }), q(70, 46, 38, 32, '#dcb27a', 2), q(70, 46, 38, 8, '#b98a50', 2), q(85, 46, 8, 14, '#fff0d0', 1), p('M78 46C76 34 84 30 86 40C88 28 98 30 95 46Z', '#4d8a4b')],
});
// Le icone della barra in basso: un tratto solo, del colore del testo.
const ICONE = {
  riassunto: ['M4 6.500C9 3.300 15 3.300 20 6.500L12 21Z', 'M6.300 10.200C10 8.200 14 8.200 17.700 10.200'], righe: ['M6 3H18V21L15 19 12 21 9 19 6 21Z', 'M9 8H15M9 12H15'], controlli: ['M12 3 20 6V11.500C20 16.500 16.500 19.500 12 21 7.500 19.500 4 16.500 4 11.500V6Z', 'M8.500 11.800 11 14.300 15.500 9.500'],
  contratto: ['M12 6.500C9.500 4.500 6.500 4.200 3.500 4.500V18.500C6.500 18.200 9.500 18.500 12 20.500 14.500 18.500 17.500 18.200 20.500 18.500V4.500C17.500 4.200 14.500 4.500 12 6.500Z', 'M12 6.500V20.500'], domande: ['M4 4.500H20V16.500H12.500L8 20.500V16.500H4Z', 'M10 8.800A2 2 0 1 1 12 11.100V11.700M12 13.900V14'],
};
export const icona = id => n('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'icona', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ICONE[id].map(d => n('path', { d })));
const disegno = id => n('svg', { viewBox: '0 0 120 84', 'aria-hidden': 'true', class: 'disegno' }, DISEGNI[id]());
// Un piatto: disegno, titolo e una riga. Con `file` diventa un selettore di PDF.
export function piatto({ id, titolo, sotto, fa, file }) {
  const x = [disegno(id), el('b', {}, titolo), el('small', {}, sotto)];
  return file ? el('label', { className: `piattino ${id} scegli` }, x, el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, onchange: e => file([...e.target.files]) })) : el('button', { className: `piattino ${id}`, onclick: fa }, x);
}
export const annuncio = ({ tono, titolo, sotto, fa }) => el('button', { className: `annuncio ${tono}`, onclick: fa }, pizzaiolo(), el('span', {}, el('b', {}, titolo), el('small', {}, sotto)));
