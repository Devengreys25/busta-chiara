// I mattoni della pagina. Tutto passa da textContent: niente HTML montato a mano.
import { GRUPPI } from './copia.js';
import { parla } from './pizzeria.js';
import { fette, stacca, versoFuori } from './pizza.js';
import { euro } from './controlli.js';

// Il simbolo € non va mai a capo da solo.
const unito = f => typeof f === 'string' ? f.replace(/(\d) €/g, '$1\u00a0€') : f;
export function el(tag, prop = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(prop)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...figli.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false && f !== 0 && f !== '').map(unito));
  return e;
}
export const blocco = (titolo, ...x) => el('section', { className: 'blocco' }, titolo && el('h2', {}, titolo), x);
export const riga = (nome, valore, ...x) => el('details', {}, el('summary', {}, el('span', {}, nome), valore), x);
export const campoBlu = (barra, ...x) => el('header', { className: 'campo-blu' }, el('div', { className: 'dentro' }, barra, x));
export const foglio = (classe, ...x) => el('div', { className: 'foglio' }, el('div', { className: 'dentro ' + classe }, x));
// Il marchio: una fetta.
function fettina() {
  const S = 'http://www.w3.org/2000/svg', v = document.createElementNS(S, 'svg'); v.setAttribute('viewBox', '0 0 32 32'); v.setAttribute('class', 'segno'); v.setAttribute('aria-hidden', 'true');
  for (const [d, c] of [['M2 9Q16 0 30 9L28 13Q16 6 4 13Z', '#e2a257'], ['M4.5 12Q16 6 27.500 12L16 31Z', '#f2c14b'], ['M10 14a2.600 2.600 0 1 0 5.200 0a2.600 2.600 0 1 0-5.200 0ZM16 19.500a2.600 2.600 0 1 0 5.200 0a2.600 2.600 0 1 0-5.200 0Z', '#86200f']]) { const p = document.createElementNS(S, 'path'); p.setAttribute('d', d); p.setAttribute('fill', c); v.append(p); }
  return v;
}
export const marca = () => el('span', { className: 'marca' }, fettina(), 'Pizza Spiegata');

// La pizza della paga. Si tocca una fetta, la sua etichetta o la riga sotto: si stacca e si spiega.
export function pizza(parti, invito, { legenda = true, netto, titolo = 'Il conto del mese' } = {}) {
  const S = 'http://www.w3.org/2000/svg', vive = parti.filter(p => p.su100 > 0 && p.euro !== 0), dati = fette(vive);
  const nodo = (t, a, ...f) => { const e = document.createElementNS(S, t); for (const [k, x] of Object.entries(a)) e.setAttribute(k, x); e.append(...f); return e; };
  const lui = parla(invito), sposta = ([x, y]) => `translate(${x}px,${y}px)`;
  let scelto = null;
  const scegli = id => {
    scelto = scelto === id ? null : id;
    for (const f of dati) f.nodo.style.transform = sposta(stacca(f, f.id === scelto ? 24 : 15));
    for (const b of tasti) b.ariaPressed = String(b.dataset.id === scelto);
    lui.di(scelto ? GRUPPI[scelto].spiega : invito);
  };
  const tasto = (id, prop, ...x) => { const b = el('button', { type: 'button', ariaPressed: 'false', onclick: () => scegli(id), ...prop }, x); b.dataset.id = id; return b; };
  for (const f of dati) { f.nodo = nodo('g', { class: 'fetta' }, ...f.forme.map(s => nodo('path', { d: s.d, fill: s.c }))); f.nodo.style.transform = sposta(stacca(f)); f.nodo.addEventListener('click', () => scegli(f.id)); }
  const svg = nodo('svg', { viewBox: '-122 -162 244 286', role: 'img', 'aria-label': 'La paga divisa in fette: ' + vive.map(p => `${GRUPPI[p.id].nome} ${p.su100}%`).join(', ') }, nodo('ellipse', { cx: 1.5, cy: 5, rx: 105, ry: 104, class: 'piatto' }), ...dati.map(f => f.nodo));
  // Cartelli fuori dalla pizza, con un filo che arriva alla fetta: così le fette si vedono intere. Il resto si legge sotto.
  const altre = dati.filter(f => f.id !== 'netto' && f.su100 >= 5).sort((a, b) => b.su100 - a.su100).slice(0, 2).map(f => ({ f, punta: versoFuori(f, 108), x: versoFuori(f, 108)[0] })).sort((a, b) => a.x - b.x);
  if (altre.length === 2 && altre[1].x - altre[0].x < 112) { const c = Math.max(-12, Math.min(12, (altre[0].x + altre[1].x) / 2)); altre[0].x = c - 56; altre[1].x = c + 56; }
  for (const k of altre) { k.x = Math.max(-72, Math.min(72, k.x)); svg.append(nodo('path', { d: `M${k.x} -142L${k.punta[0]} ${k.punta[1]}`, class: 'filo' }), nodo('circle', { cx: k.punta[0], cy: k.punta[1], r: 3.2, class: 'puntale' })); }
  const cartello = (f, x, y) => tasto(f.id, { className: f.id === 'netto' ? 'cartello mio' : 'cartello', style: `left:${(x + 122) / 2.44}%;top:${(y + 162) / 2.86}%` }, `${GRUPPI[f.id].nome} ${f.su100}%`);
  const mia = dati.find(f => f.id === 'netto'), etichette = [...altre.map(k => cartello(k.f, k.x, -143)), ...(mia ? [cartello(mia, 0, 103)] : [])];
  // Lo scontrino: guadagnato, meno tolto, uguale quello che resta. Ogni riga tolta si tocca, come la sua fetta.
  const mio = vive.find(p => p.id === 'netto'), tolte = parti.filter(p => p.id !== 'netto' && p.euro > 0).sort((a, b) => b.euro - a.euro), tutto = parti.reduce((t, p) => t + p.euro, 0);
  const righe = legenda ? tolte.map(p => tasto(p.id, { className: 'tolta' }, el('span', {}, GRUPPI[p.id].nome, el('small', {}, p.su100 ? `${p.su100}%` : 'meno di 1%')), el('b', {}, `− ${euro(p.euro)}`))) : [];
  // i centesimi per arrivare alla cifra scritta: così lo scontrino finisce sul netto vero
  const avanzo = mio && Number.isFinite(netto) ? Math.round((netto - mio.euro) * 100) / 100 : 0, centesimi = Math.abs(avanzo) >= 0.01 && Math.abs(avanzo) <= 1;
  const totale = legenda && mio && tasto('netto', { className: 'resta' }, el('span', {}, 'Resta a te', el('small', {}, 'netto')), el('b', {}, euro(centesimi ? netto : mio.euro)));
  const scontrino = legenda && el('div', { className: 'gruppi' }, el('p', { className: 'conto-titolo' }, titolo), el('p', { className: 'paga-intera' }, el('span', {}, 'Hai guadagnato', el('small', {}, 'lordo')), el('b', {}, euro(tutto))), righe, centesimi && el('p', { className: 'centesimi' }, el('span', {}, 'Arrotondamento'), el('b', {}, `${avanzo < 0 ? '−' : '+'} ${euro(Math.abs(avanzo))}`)), totale);
  const tasti = [...etichette, ...righe, ...(totale ? [totale] : [])];
  return el('figure', { className: 'pizza' }, el('div', { className: 'tonda' }, svg, etichette), lui.nodo, scontrino);
}

export const perc = (n, cifre = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: cifre }) + '%';
// Una barra sottile che parte da zero: quanto pesa una cosa sul totale.
export const peso = (quota, da = 0, classe = '') => el('span', { className: 'peso', ariaHidden: 'true' }, el('i', { className: classe, style: `margin-left:${da * 100}%;width:${quota > 0 ? Math.max(0.6, Math.min(100, quota * 100)) : 0}%` }));

// Colonne da zero, una per mese, con il valore sopra.
export function colonne(dati, titolo) {
  const max = Math.max(...dati.map(d => d.valore));
  return el('figure', { className: dati.length > 6 ? 'colonne tante' : 'colonne', role: 'img', ariaLabel: `${titolo}: ${dati.map(d => `${d.nome} ${d.testo}`).join(', ')}` }, dati.map((d, i) => el('div', { className: i === dati.length - 1 ? 'ultima' : '' }, el('b', {}, d.testo), el('i', { style: dati.length > 6 ? `width:${d.valore / max * 100}%` : `height:${d.valore / max * 9}rem` }), el('span', {}, d.nome))));
}

// Linea a gradini nel tempo. Si legge con il dito, con il mouse o con le frecce della tastiera.
export function gradini(punti, durata, scrivi) {
  const S = 'http://www.w3.org/2000/svg', L = 340, H = 170, v = punti.map(p => p.valore), giu = Math.min(...v), su = Math.max(...v), spazio = (su - giu) || 1;
  const X = m => 6 + m / durata * (L - 12), Y = n => H - 14 - (n - giu) / spazio * (H - 30);
  const nodo = (t, a) => { const e = document.createElementNS(S, t); for (const [k, x] of Object.entries(a)) e.setAttribute(k, x); return e; };
  let d = '';
  punti.forEach((p, i) => { d += i ? `H${X(p.mese)}V${Y(p.valore)}` : `M${X(0)},${Y(p.valore)}`; }); d += `H${X(durata)}`;
  const svg = nodo('svg', { viewBox: `0 0 ${L} ${H}`, class: 'gradini', tabindex: '0', role: 'slider', 'aria-label': 'Scorri gli aumenti', 'aria-valuemin': 1, 'aria-valuemax': punti.length });
  const guida = nodo('line', { y1: 0, y2: H, class: 'guida' }), segno = nodo('circle', { r: 6, class: 'segnalino' });
  svg.append(nodo('line', { x1: 0, x2: L, y1: H - 1, y2: H - 1, class: 'asse' }), nodo('path', { d, class: 'linea' }), ...punti.slice(1).map(p => nodo('circle', { cx: X(p.mese), cy: Y(p.valore), r: 3.5, class: 'punto' })), guida, segno);
  const lettura = el('p', { className: 'lettura', ariaLive: 'polite' });
  let i = 0;
  const scegli = n => { i = Math.max(0, Math.min(punti.length - 1, n)); const p = punti[i], x = X(p.mese); guida.setAttribute('x1', x); guida.setAttribute('x2', x); segno.setAttribute('cx', x); segno.setAttribute('cy', Y(p.valore)); const t = scrivi(p, i); svg.setAttribute('aria-valuenow', i + 1); svg.setAttribute('aria-valuetext', t.join(' ')); lettura.replaceChildren(el('b', {}, t[0]), t[1]); };
  const tocco = e => { const r = svg.getBoundingClientRect(), m = ((e.clientX - r.left) / r.width * L - 6) / (L - 12) * durata; scegli(punti.findLastIndex(p => p.mese <= m)); };
  svg.addEventListener('pointerdown', tocco); svg.addEventListener('pointermove', tocco);
  svg.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (k) { e.preventDefault(); scegli(i + k); } });
  scegli(punti.length - 1);
  return el('figure', { className: 'crescita' }, lettura, svg, el('div', { className: 'estremi', ariaHidden: 'true' }, el('span', {}, 'Oggi'), el('span', {}, `Fra ${durata / 12} anni`)));
}
