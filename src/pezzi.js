// I mattoni della pagina. Tutto passa da textContent: niente HTML montato a mano.
import { GRUPPI } from './copia.js';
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
export const marca = () => el('span', { className: 'marca' }, el('span', { className: 'segno', ariaHidden: 'true' }, el('i'), el('i'), el('i'), el('i')), 'Busta Chiara');

// I cento quadratini: ognuno è un euro su cento. Toccando un gruppo si accende e si spiega.
export function cento(parti, invito, conImporti) {
  const vive = parti.filter(p => p.euro > 0 && p.su100 > 0);
  const spiega = el('p', { className: 'spiega', ariaLive: 'polite' }, invito);
  const quadri = el('div', { className: 'quadri', role: 'img', ariaLabel: 'Dove va la paga: ' + vive.map(p => `${GRUPPI[p.id].nome} ${p.su100}%`).join(', ') }, vive.flatMap(p => Array.from({ length: p.su100 }, () => el('i', { className: p.id }))));
  [...quadri.children].forEach((q, n) => { q.style.animationDelay = n * 5 + 'ms'; });
  let scelto = null;
  const gruppi = el('div', { className: 'gruppi' }, vive.map(p => el('button', { type: 'button', ariaPressed: 'false', onclick: e => {
    scelto = scelto === p.id ? null : p.id;
    for (const b of gruppi.children) b.ariaPressed = String(b === e.currentTarget && scelto !== null);
    for (const q of quadri.children) q.classList.toggle('spento', scelto !== null && !q.classList.contains(scelto));
    spiega.textContent = scelto ? GRUPPI[p.id].spiega : invito;
  } }, el('i', { className: p.id }), el('span', {}, GRUPPI[p.id].nome, conImporti && el('small', {}, euro(p.euro))), el('b', {}, `${p.su100}%`))));
  return el('figure', { className: 'cento' }, quadri, gruppi, spiega);
}

export const perc = (n, cifre = 1) => n.toLocaleString('it-IT', { maximumFractionDigits: cifre }) + '%';
// Una barra sottile che parte da zero: quanto pesa una cosa sul totale.
export const peso = (quota, da = 0, classe = '') => el('span', { className: 'peso', ariaHidden: 'true' }, el('i', { className: classe, style: `margin-left:${da * 100}%;width:${quota > 0 ? Math.max(0.6, Math.min(100, quota * 100)) : 0}%` }));

// Colonne da zero, una per mese, con il valore sopra.
export function colonne(dati, titolo) {
  const max = Math.max(...dati.map(d => d.valore));
  return el('figure', { className: 'colonne', role: 'img', ariaLabel: `${titolo}: ${dati.map(d => `${d.nome} ${d.testo}`).join(', ')}` }, dati.map((d, i) => el('div', { className: i === dati.length - 1 ? 'ultima' : '' }, el('b', {}, d.testo), el('i', { style: `height:${d.valore / max * 9}rem` }), el('span', {}, d.nome))));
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
