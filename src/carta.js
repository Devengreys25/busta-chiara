// La carta di «Cosa ti spetta»: un menù di carta a capitoli. Si gira pagina con le linguette, si apre una riga per volta.
import { el } from './pezzi.js';
import { n, parla } from './pizzeria.js';

const CAPITOLI = [
  { id: 'riposo', nome: 'Tempo libero', corto: 'Riposo', dice: 'Il riposo è l\'ingrediente segreto. Ecco quanto te ne spetta.', voci: ['ferie', 'permessi', 'casa', 'studio', 'riposo'] },
  { id: 'soldi', nome: 'Soldi', corto: 'Soldi', dice: 'Qui c\'è quello che si aggiunge alla paga. Tocca una riga.', voci: ['extra', 'mensilita', 'pensione', 'trasferta', 'sanita'] },
  { id: 'succede', nome: 'Se succede qualcosa', corto: 'Imprevisti', dice: 'Spero non ti serva, ma è meglio saperlo prima.', voci: ['malattia', 'famiglia', 'tutele', 'dimissioni', 'appalto'] },
];
// Icone a due tinte sole, inchiostro e panna: ombrellone, moneta, cerotto, valigetta.
const SCURO = '#3a140c', PANNA = '#fff6e3';
const riga = (d, stroke, w) => n('path', { d, stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const SEGNI = {
  riposo: () => [riga('M10 43.5H38', SCURO, 4), n('g', { transform: 'rotate(14 24 26)' }, riga('M24 22V43', SCURO, 4), n('path', { d: 'M3 25A21 21 0 0 1 45 25Z', fill: SCURO }), n('path', { d: 'M24 7C17 11 15 18 15 25H33C33 18 31 11 24 7Z', fill: PANNA }))],
  soldi: () => [n('circle', { cx: 24, cy: 24, r: 21, fill: SCURO }), riga('M32 16.5A10.5 10.5 0 1 0 32 31.5', PANNA, 4.4), riga('M12 21.5H26M12 27H25', PANNA, 3.6)],
  succede: () => n('g', { transform: 'rotate(-45 24 24)' }, n('rect', { x: 0, y: 14, width: 48, height: 20, rx: 10, fill: SCURO }), n('rect', { x: 14.5, y: 14, width: 19, height: 20, fill: PANNA }), [[20, 20], [28, 20], [20, 28], [28, 28]].map(([cx, cy]) => n('circle', { cx, cy, r: 2.2, fill: SCURO }))),
  agenzia: () => [riga('M16 15V11Q16 7 20 7H28Q32 7 32 11V15', SCURO, 4.4), n('rect', { x: 3, y: 14, width: 42, height: 29, rx: 6, fill: SCURO }), riga('M4 27H44', PANNA, 3), n('rect', { x: 19, y: 22.5, width: 10, height: 9, rx: 2.5, fill: PANNA })],
};
const segno = id => n('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true', class: 'segnetto', fill: 'none' }, SEGNI[id]());
const mano = lato => n('svg', { viewBox: '0 0 34 26', class: 'mano ' + lato, 'aria-hidden': 'true' }, n('rect', { x: 1, y: 0, width: 32, height: 13, rx: 5, fill: '#fff6e3' }), [0, 1, 2, 3].map(i => n('rect', { x: 2 + i * 7.6, y: 7, width: 7, height: 18 - (i % 3 ? 0 : 3), rx: 3.5, fill: '#efb48f' })));

// schede: quelle di clausole.js. agenzia: { schede, testa, piede } o niente.
export function carta({ titolo, sotto, schede, agenzia, inizio }) {
  const capitoli = CAPITOLI.map(c => ({ ...c, schede: c.voci.map(id => schede.find(x => x.id === id)).filter(Boolean) })).filter(c => c.schede.length);
  if (agenzia) capitoli.push({ id: 'agenzia', nome: 'Con l\'agenzia', corto: 'Agenzia', dice: 'Questi li hai in più, perché ti assume un\'agenzia. Si chiedono online.', ...agenzia });
  const lui = parla(inizio), linguette = [], pagine = [], foglio = el('div', { className: 'foglio-carta' });
  const vai = id => { foglio.dataset.aperto = id; for (const x of [...linguette, ...pagine]) { const si = x.dataset.id === id; x.classList.toggle('attiva', si); if (x.type === 'button') x.ariaSelected = String(si); } };
  for (const c of capitoli) {
    const l = el('button', { type: 'button', role: 'tab', className: `linguetta ${c.id}`, onclick: () => { vai(c.id); lui.di(c.dice); } }, segno(c.id), el('span', {}, c.corto)); l.dataset.id = c.id; linguette.push(l);
    const p = el('section', { className: `capitolo ${c.id}` }, el('h3', {}, segno(c.id), c.nome), c.testa, c.schede.map(x => {
      const d = el('details', { className: 'portata' }, el('summary', {}, el('span', { className: 'riga-carta' }, el('b', {}, x.titolo), el('i', { ariaHidden: 'true' }), el('strong', {}, x.grande)), el('small', {}, x.sotto)), el('div', {}, x.testo.map(t => el('p', {}, t)), x.art && el('p', { className: 'art' }, `Nel contratto: ${x.art}.`)));
      d.addEventListener('toggle', () => { if (d.open) for (const y of p.querySelectorAll('.portata[open]')) if (y !== d && !y.dataset.fissa) y.open = false; });
      return d;
    }), c.piede); p.dataset.id = c.id; pagine.push(p);
  }
  vai(capitoli[0].id);
  foglio.append(mano('sinistra'), mano('destra'));
  if (capitoli.length > 1) foglio.append(el('div', { className: 'linguette', role: 'tablist' }, linguette));
  foglio.append(el('div', { className: 'cornice' }, el('h2', {}, titolo), ...(sotto ? [el('p', { className: 'sottotitolo' }, sotto)] : []), el('div', { className: 'capitoli' }, pagine)));
  return el('div', { className: 'sala tavolo' }, lui.nodo, foglio);
}
