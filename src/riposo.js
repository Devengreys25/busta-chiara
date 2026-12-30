// «Hai da parte»: un calendario dove ogni quadratino è un giorno di lavoro da passare a casa.
import { el } from './pezzi.js';
import { parla } from './pizzeria.js';
import { RATEI } from './voci.js';

const COLORE = { ferie: '#ffc62e', exfest: '#ef5a3c', rol: '#5da668', bancaore: '#9a6fb0' }, MASSIMO = 60;
const f = (n, d = 1) => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('it-IT', { maximumFractionDigits: d });
// Dai saldi in ore ai quadratini: ognuno è un elenco di pezzi { id, da, a } fra 0 e 1. L'ultimo può essere a metà.
export function quadratini(ratei, ore = 8) {
  const out = []; let dove = 0;
  for (const r of ratei) { let resta = Math.max(0, r.saldo / ore); while (resta > 1e-6) { const k = Math.floor(dove + 1e-9), da = Math.max(0, dove - k), q = Math.min(1 - da, resta); (out[k] ??= []).push({ id: r.id, da, a: da + q }); dove += q; resta -= q; } }
  return out;
}
export function riposo(s) {
  const info = s.ratei.map(r => ({ ...r, x: RATEI.find(k => k.id === r.id) })), giorni = s.ore ? info.reduce((t, r) => t + Math.max(0, r.saldo), 0) / 8 : 0, sotto = info.some(r => r.saldo < 0);
  const inizio = giorni > 0 ? `Ogni quadratino è un giorno di lavoro pagato che passi a casa.${giorni >= 5 ? ` Tutti di fila sono circa ${f(giorni / 5, 0)} ${Math.round(giorni / 5) === 1 ? 'settimana' : 'settimane'}.` : ''}` : sotto ? 'Sotto zero vuol dire che ne hai già usate più di quante ne hai maturate: le recuperi nei prossimi mesi. Se vai via prima, possono toglierle dall\'ultima busta: chiedi.' : s.ore ? 'Qui non ti resta niente da parte. Maturano ancora ogni mese di lavoro.' : 'La busta non dice se sono ore o giorni: di solito, se superano la trentina, sono ore.';
  const lui = parla(inizio), griglia = el('div', { className: 'giorni', role: 'img', ariaLabel: `${f(giorni)} giorni di riposo` });
  const celle = quadratini(info).slice(0, MASSIMO).map(pz => { const c = el('i', { style: `background:linear-gradient(90deg,${pz.map(p => `${COLORE[p.id]} ${p.da * 100}% ${p.a * 100}%`).join(',')},#f3e7d3 ${pz.at(-1).a * 100}%)` }); c.dataset.id = pz.map(p => p.id).join(' '); return c; });
  while (celle.length % 5) celle.push(el('i', { className: 'vuoto' }));
  griglia.append(...['L', 'M', 'M', 'G', 'V'].map(t => el('span', { ariaHidden: 'true' }, t)), ...celle);
  let scelto = null;
  const righe = info.map(r => {
    const tot = r.residuo + r.maturato, usate = !r.aMano && tot > 0 && r.goduto >= 0 ? `usate ${f(s.ore ? r.goduto / 8 : r.goduto)} su ${f(s.ore ? tot / 8 : tot)}` : '';
    const b = el('button', { type: 'button', className: 'contatore', ariaPressed: 'false', onclick: () => {
      scelto = scelto === r.id ? null : r.id; for (const x of righe) x.ariaPressed = String(x.dataset.id === scelto); for (const c of celle) c.classList.toggle('spento', !!scelto && !(c.dataset.id || '').split(' ').includes(scelto));
      if (!scelto) lui.di(inizio); else lui.di(el('b', {}, `${r.x.nome}. `), r.x.spiega, r.aMano ? ' Il numero l\'hai scritto tu.' : ` Quest'anno ne hai maturate ${f(r.maturato)}${s.ore ? ' ore' : ''} e usate ${f(r.goduto)}${r.residuo ? `. Dall'anno scorso ne avevi ${f(r.residuo)}: le vecchie possono scadere, chiedi quando` : ''}.`);
    } }, el('i', { style: `background:${COLORE[r.id]}` }), el('span', {}, el('b', {}, r.x.nome), usate && el('small', {}, usate)), el('strong', {}, f(s.ore ? r.saldo / 8 : r.saldo), el('small', {}, s.ore ? (f(r.saldo / 8) === '1' ? ' giorno' : ' giorni') : ''))); b.dataset.id = r.id; return b;
  });
  return el('div', { className: 'sala tavolo' }, lui.nodo, el('div', { className: 'calendario' }, el('div', { className: 'anelli', ariaHidden: 'true' }, [0, 1, 2, 3].map(() => el('i', {}))),
    giorni > 0 && [el('p', { className: 'quanti' }, el('b', {}, f(giorni)), giorni === 1 ? 'giorno di riposo' : 'giorni di riposo'), griglia, giorni > MASSIMO && el('p', { className: 'tenue' }, `Ne disegno ${MASSIMO}: gli altri li hai comunque.`)], el('div', {}, righe), s.ore && el('p', { className: 'nota-carta' }, 'Un giorno sono 8 ore. Sabati e domeniche non contano.')));
}
