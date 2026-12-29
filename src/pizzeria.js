// La pizzeria: il pizzaiolo che parla e la cucina dove finiscono le fette. Disegni fatti a mano, niente immagini.
// Nella cucina si conta: ogni ciocco, scatola, lampione o moneta è un euro su 100 guadagnati.
import { el } from './pezzi.js';
import { GRUPPI } from './copia.js';

const S = 'http://www.w3.org/2000/svg';
const n = (t, a = {}, ...f) => { const e = document.createElementNS(S, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...f.flat(Infinity).filter(Boolean)); return e; };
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

// Il menù lo tiene in mano lui.
const mano = lato => n('svg', { viewBox: '0 0 34 26', class: 'mano ' + lato, 'aria-hidden': 'true' }, q(1, 0, 32, 13, '#fff6e3', 5), [0, 1, 2, 3].map(i => q(2 + i * 7.6, 7, 7, 18 - (i % 3 ? 0 : 3), '#efb48f', 3.5)));
export function menu(portate) {
  const lui = parla('Che ti porto?');
  const carta = el('div', { className: 'carta menu' }, mano('sinistra'), mano('destra'), portate.map(({ battuta, nodo }) => { nodo.addEventListener('toggle', () => { if (nodo.open) { lui.di(battuta); for (const x of portate) if (x.nodo !== nodo) x.nodo.open = false; } else if (!portate.some(x => x.nodo.open)) lui.di('Che ti porto?'); }); return nodo; }));
  return el('div', { className: 'sala' }, lui.nodo, carta);
}

const DICE = {
  netto: k => `La pizza è tua: ${k} € su 100 arrivano sul conto.`,
  irpef: k => `${k} ${k === 1 ? 'ciocco' : 'ciocchi'} di legna: le tasse. Tengono acceso il forno di tutti, cioè ospedali, scuole e strade.`,
  contributi: k => `${k} ${k === 1 ? 'scatola messa' : 'scatole messe'} da parte: i contributi. Le riapri con la pensione, oppure se ti ammali o resti senza lavoro.`,
  addizionali: k => `${k} ${k === 1 ? 'lampione acceso' : 'lampioni accesi'} fuori dalla finestra: Regione e Comune, per i servizi di dove abiti.`,
  altre: k => `${k} ${k === 1 ? 'moneta' : 'monete'} nel barattolo: quote, rate, mensa e altro. Le trovi una per una in «Righe».`,
};
const POSTI = { contributi: [18, 91], irpef: [50, 91], netto: [50, 9], addizionali: [83, 9], altre: [84, 91] };

// parti: [{ id, su100 }], già arrotondate a 100.
export function cucina(parti, inizio) {
  const di = id => Math.max(0, Math.round(parti.find(x => x.id === id)?.su100 || 0));
  const tasse = di('irpef'), scatole = Math.min(16, di('contributi')), luci = Math.min(6, di('addizionali')), monete = Math.min(24, di('altre'));
  const f = 0.55 + Math.min(1, tasse / 25) * 0.6;   // più tasse, più fiamma
  const fiamma = (x, k, c1, c2, dopo) => n('g', { transform: `translate(${x} 158) scale(${k * f})` }, n('g', { class: 'fiamma ' + dopo }, p('M0 0C-20 0-21-20-10-33C-9-25-4-25-5-33C-6-46 2-54 7-62C6-48 21-38 20-19C20-6 12 0 0 0Z', c1), p('M1 0C-9 0-11-11-4-19C-2-13 1-17 2-28C9-20 12-14 11-8C10-3 7 0 1 0Z', c2)));
  const mattoni = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) mattoni.push(q(96 + c * 21 - (r % 2) * 10, 52 + r * 13, 18, 10, (r * 5 + c * 3) % 4 ? '#c9694a' : '#b85537', 2));
  const legna = [];
  for (let i = 0, riga = 0, posto = 0; i < Math.min(tasse, 45); i++) { const quanti = 9 - (riga % 2); const x = 118 + riga % 2 * 7.5 + posto * 15, y = 252 - riga * 13; legna.push(o(x, y, 7, 7, '#7a4424'), o(x, y, 5.2, 5.2, '#e2a257'), o(x, y, 2.4, 2.4, '#c47a33')); if (++posto === quanti) { posto = 0; riga++; } }
  const svg = n('svg', { viewBox: '0 0 360 322', role: 'img', 'aria-label': `La cucina, su 100 euro guadagnati: ${parti.filter(x => di(x.id)).map(x => `${GRUPPI[x.id].nome} ${di(x.id)}`).join(', ')}` },
    n('defs', {}, n('clipPath', { id: 'cupola' }, p('M96 168V128C96 80 134 52 180 52S264 80 264 128V168Z')), n('clipPath', { id: 'bocca' }, p('M127 160V138C127 112 150 97 180 97S233 112 233 138V160Z'))),
    q(0, 264, 360, 58, '#8f2010'), q(0, 262, 360, 4, '#6d1609'),
    // la canna fumaria
    q(166, 0, 28, 60, '#a4482d'), q(161, 34, 38, 8, '#8c3a22', 2),
    // forno e legnaia
    n('g', { 'clip-path': 'url(#cupola)' }, q(90, 40, 180, 130, '#e0906f'), mattoni),
    p('M119 160V138C119 107 146 89 180 89S241 107 241 138V160Z', '#8c3a22'), p('M127 160V138C127 112 150 97 180 97S233 112 233 138V160Z', '#2a0f08'),
    n('g', { 'clip-path': 'url(#bocca)' }, o(180, 162, 62, 26, '#7c2510'), tasse > 0 ? [fiamma(147, 0.85, '#e8662a', '#ffc95a', 'b'), fiamma(213, 0.8, '#e8662a', '#ffc95a', 'c'), fiamma(180, 1.05, '#f07c2c', '#ffe08a', 'a')] : null),
    o(180, 157, 40, 8, '#c47a33'), o(180, 155, 38, 7, '#e2a257'), o(180, 154.5, 31, 5, '#d9412a'), [[164, 154], [178, 157], [194, 153], [181, 152]].map(([x, y]) => o(x, y, 5, 1.9, '#fff6e3')),
    q(86, 163, 188, 12, '#e8c79a', 3), q(86, 172, 188, 3, '#c79a63'), q(96, 175, 168, 89, '#b85537'), p('M106 264V200C106 187 115 182 126 182H234C245 182 254 187 254 200V264Z', '#4a180c'), legna,
    // le scatole per dopo
    q(10, 262, 78, 4, '#6d1609'), Array.from({ length: scatole }, (_, i) => { const x = 16 + (i * 7 % 5), y = 252 - i * 11.5; return [q(x, y, 62, 10.5, '#d8b07a', 1.5), q(x, y, 62, 3.2, '#f0d3a4', 1.5), q(x + 24, y + 5, 14, 3, '#bd2f18', 1)]; }),
    // la finestra sulla strada
    q(286, 54, 64, 92, '#7a4424', 4), q(291, 59, 54, 82, '#2b2a4a'), p('M291 141V118H303V108H318V122H330V112H345V141Z', '#191832'),
    Array.from({ length: luci }, (_, i) => { const x = 318 + (i - (luci - 1) / 2) * Math.min(18, 48 / luci); return [o(x, 86, 10, 10, '#ffd98a', { opacity: 0.28 }), q(x - 1, 88, 2, 53, '#8a86b8'), o(x, 86, 4.5, 5, '#ffe9a8')]; }),
    q(281, 144, 74, 6, '#955a31', 2),
    // il bancone e il barattolo
    q(282, 216, 78, 48, '#a4482d'), q(276, 210, 84, 8, '#e8c79a', 2),
    monete > 0 && [q(300, 172, 40, 38, '#fff6e3', 6, { opacity: 0.55 }), Array.from({ length: monete }, (_, i) => o(309 + (i % 3) * 11, 206 - Math.floor(i / 3) * 4.4, 5.4, 2.4, i % 2 ? '#c98f25' : '#f2c14b')), q(298, 168, 44, 6, '#c47a33', 3)]);
  const nota = parla(inizio), tasti = [];
  let scelto = null;
  for (const x of parti) { const k = di(x.id); if (!k || !POSTI[x.id]) continue; const [l, t] = POSTI[x.id];
    const b = el('button', { type: 'button', className: 'targa', ariaPressed: 'false', style: `left:${l}%;top:${t}%`, onclick: () => { scelto = scelto === x.id ? null : x.id; for (const y of tasti) y.ariaPressed = String(y.dataset.id === scelto); nota.di(scelto ? DICE[scelto](k) : inizio); } }, x.id === 'addizionali' ? 'Comune' : GRUPPI[x.id].nome, ' ', el('b', {}, String(k))); b.dataset.id = x.id; tasti.push(b); }
  return el('figure', { className: 'sala cucina' }, el('div', { className: 'scena' }, svg, tasti), nota.nodo);
}
