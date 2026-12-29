// La carta di «Cosa ti spetta»: un menù di carta a capitoli. Si gira pagina con le linguette, si apre una riga per volta.
import { el } from './pezzi.js';
import { n, parla } from './pizzeria.js';

const CAPITOLI = [
  { id: 'riposo', nome: 'Tempo libero', corto: 'Riposo', dice: 'Il riposo è l\'ingrediente segreto. Ecco quanto te ne spetta.', voci: ['ferie', 'permessi', 'casa', 'studio', 'riposo'] },
  { id: 'soldi', nome: 'Soldi', corto: 'Soldi', dice: 'Qui c\'è quello che si aggiunge alla paga. Tocca una riga.', voci: ['extra', 'mensilita', 'pensione', 'trasferta', 'sanita'] },
  { id: 'succede', nome: 'Se succede qualcosa', corto: 'Imprevisti', dice: 'Spero non ti serva, ma è meglio saperlo prima.', voci: ['malattia', 'famiglia', 'tutele', 'dimissioni', 'appalto'] },
];
const SEGNI = {
  riposo: () => [n('circle', { cx: 24, cy: 24, r: 9, fill: '#f2b01e' }), n('path', { d: 'M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4 4M33.5 33.5l4 4M37.5 10.500l-4 4M14.5 33.5l-4 4', stroke: 'currentColor', 'stroke-width': 3.6, 'stroke-linecap': 'round' })],
  soldi: () => [36, 28, 20, 12].map((y, i) => n('ellipse', { cx: 24, cy: y, rx: 15, ry: 6, fill: i === 3 ? '#ffe08a' : '#f2c14b', stroke: 'currentColor', 'stroke-width': 2.6 })),
  succede: () => [n('path', { d: 'M24 5 41 11V23C41 33 34 40 24 44 14 40 7 33 7 23V11Z', fill: '#fff6e3', stroke: 'currentColor', 'stroke-width': 3 }), n('path', { d: 'M24 15v16M16 23h16', stroke: '#a32812', 'stroke-width': 5, 'stroke-linecap': 'round' })],
  agenzia: () => [n('path', { d: 'M8 20H40V42H8Z', fill: '#a9c79b', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' }), n('path', { d: 'M5 13H43V21H5Z', fill: '#a9c79b', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' }), n('path', { d: 'M24 13V42M24 13C14 13 12 4 18 4S24 13 24 13 24 4 30 4 34 13 24 13', stroke: '#a32812', 'stroke-width': 3.6, fill: 'none' })],
};
const segno = id => n('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true', class: 'segnetto', fill: 'none' }, SEGNI[id]());
const mano = lato => n('svg', { viewBox: '0 0 34 26', class: 'mano ' + lato, 'aria-hidden': 'true' }, n('rect', { x: 1, y: 0, width: 32, height: 13, rx: 5, fill: '#fff6e3' }), [0, 1, 2, 3].map(i => n('rect', { x: 2 + i * 7.6, y: 7, width: 7, height: 18 - (i % 3 ? 0 : 3), rx: 3.5, fill: '#efb48f' })));

// schede: quelle di clausole.js. agenzia: { schede, testa, piede } o niente.
export function carta({ titolo, sotto, schede, agenzia, inizio }) {
  const capitoli = CAPITOLI.map(c => ({ ...c, schede: c.voci.map(id => schede.find(x => x.id === id)).filter(Boolean) })).filter(c => c.schede.length);
  if (agenzia) capitoli.push({ id: 'agenzia', nome: 'Con l\'agenzia', corto: 'Agenzia', dice: 'Questi li hai in più, perché ti assume un\'agenzia. Si chiedono online.', ...agenzia });
  const lui = parla(inizio), linguette = [], pagine = [];
  const vai = id => { for (const x of [...linguette, ...pagine]) { const si = x.dataset.id === id; x.classList.toggle('attiva', si); if (x.type === 'button') x.ariaSelected = String(si); } };
  for (const c of capitoli) {
    const l = el('button', { type: 'button', role: 'tab', className: `linguetta ${c.id}`, onclick: () => { vai(c.id); lui.di(c.dice); } }, segno(c.id), c.corto); l.dataset.id = c.id; linguette.push(l);
    const p = el('section', { className: `capitolo ${c.id}` }, el('h3', {}, segno(c.id), c.nome), c.testa, c.schede.map(x => {
      const d = el('details', { className: 'portata' }, el('summary', {}, el('span', { className: 'riga-carta' }, el('b', {}, x.titolo), el('i', { ariaHidden: 'true' }), el('strong', {}, x.grande)), el('small', {}, x.sotto)), el('div', {}, x.testo.map(t => el('p', {}, t)), x.art && el('p', { className: 'art' }, `Nel contratto: ${x.art}.`)));
      d.addEventListener('toggle', () => { if (d.open) for (const y of p.querySelectorAll('.portata[open]')) if (y !== d && !y.dataset.fissa) y.open = false; });
      return d;
    }), c.piede); p.dataset.id = c.id; pagine.push(p);
  }
  vai(capitoli[0].id);
  return el('div', { className: 'sala tavolo' }, lui.nodo, el('div', { className: 'foglio-carta' }, mano('sinistra'), mano('destra'), el('div', { className: 'cornice' }, el('h2', {}, titolo), sotto && el('p', { className: 'sottotitolo' }, sotto), capitoli.length > 1 && el('div', { className: 'linguette', role: 'tablist' }, linguette), el('div', { className: 'capitoli' }, pagine))));
}
