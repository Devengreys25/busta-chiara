// «Crea la pizza»: si compone un'offerta di lavoro un ingrediente per volta. «Inforna» la trasforma in una busta possibile.
import { conPaghe, CONTRATTI } from './contratti.js';
import { euro } from './controlli.js';
import { INGREDIENTI } from './ingredienti.js';
import { REGOLE } from './regole.js';
import { annoOfferta, bustaDaOfferta, letteraOfferta } from './offerta.js';
import { blocco, campoBlu, el, foglio } from './pezzi.js';
import { FORMA, POSTI, simbolo } from './pagina-pizza.js';
import { n, parla } from './pizzeria.js';

const vuoto = () => ({ ccnl: '', livello: '', modo: 'ral', cifra: '', orario: '100', tipo: 'fisso', giovane: false, pasti: 8, sopra: [] });
let C = vuoto(); export const offertaDiPrima = () => C;
const num = t => { const p = String(t).trim().replace(/[€\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : 0; };
const tondo = x => `${Math.round(x).toLocaleString('it-IT', { useGrouping: 'always' })} €`;
const c = (cx, cy, r, fill) => n('circle', { cx, cy, r, fill });
const PROMESSE = ['pasti', 'casa', 'premio', 'sanita', 'pensione'].map(id => INGREDIENTI.find(x => x.id === id));
const MOZZARELLA = [[-38, -40, 17], [30, -52, 14], [56, 8, 16], [8, 6, 18], [-55, 18, 14], [-18, 52, 16], [38, 50, 14]];

export function paginaCrea({ barra, piede, copia, inforna }) {
  const oggi = new Date(), quando = `${oggi.getFullYear()}-${String(oggi.getMonth() + 1).padStart(2, '0')}-${String(oggi.getDate()).padStart(2, '0')}`;
  const h = el('h1', {}), lui = parla(''), sugo = n('g', {}), bianca = n('g', {}), condita = n('g', {}), giro = n('g', { class: 'misura' }, n('ellipse', { cx: 1.5, cy: 5, rx: 104, ry: 103, fill: 'rgba(60,12,4,.42)' }), c(0, 0, 100, '#c47a33'), c(0, 0, 97.5, '#e2a257'), c(0, 0, 86, '#ecbd7c'), sugo, bianca, condita);
  const svg = n('svg', { viewBox: '-112 -108 224 218', role: 'img', class: 'tutta' }, giro), modulo = el('div', { className: 'crea' }), sotto = el('div', { style: 'display:grid;gap:1.4rem' });
  const dati = () => ({ ...C, cifra: num(C.cifra), orario: +C.orario, quando }), busta = () => bustaDaOfferta(dati(), C.sopra.includes('pasti') ? +C.pasti : 0);
  const chip = (nome, k, voci) => el('div', { className: 'scelte', role: 'group', ariaLabel: nome }, voci.map(([v, t]) => el('button', { type: 'button', ariaPressed: String(C[k] === v), onclick: () => { C[k] = v; if (k === 'modo') C.cifra = ''; disegna(); } }, t)));
  const passo = (titolo, aiuto, ...x) => el('section', { className: 'passo-crea' }, el('h2', {}, titolo), aiuto && el('p', { className: 'tenue' }, aiuto), x);

  function disegna() {
    const p = CONTRATTI[C.ccnl]?.paghe; if (C.modo === 'minimo' && !p) C.modo = 'ral'; if (C.livello && !p?.ordine.includes(C.livello)) C.livello = '';
    const numero = C.modo !== 'minimo' && el('label', { className: 'campo' }, C.modo === 'ral' ? 'Lordo all\'anno (RAL)' : 'Netto al mese', el('input', { type: 'text', inputMode: 'decimal', value: C.cifra, placeholder: C.modo === 'ral' ? 'Per esempio 24000' : 'Per esempio 1500', oninput: e => { C.cifra = e.target.value; conta(); } }), el('small', {}, C.modo === 'netto' ? 'Un netto detto a voce è una stima: cambia da persona a persona. Chiedi sempre il lordo.' : ''));
    modulo.replaceChildren(
      passo('1. L\'impasto', 'Il contratto collettivo. Se non te l\'hanno detto, vai avanti lo stesso.',
        el('select', { ariaLabel: 'Contratto dell\'offerta', onchange: e => { C.ccnl = e.target.value; C.livello = ''; disegna(); } }, el('option', { value: '' }, 'Non lo so ancora'), conPaghe.map(([k, x]) => el('option', { value: k, selected: k === C.ccnl }, `${x.nome}, ${k}`))),
        p && el('select', { ariaLabel: 'Livello dell\'offerta', onchange: e => { C.livello = e.target.value; if (!C.livello && C.modo === 'minimo') C.modo = 'ral'; disegna(); } }, el('option', { value: '' }, 'Livello: non me l\'hanno detto'), p.ordine.map(l => el('option', { value: l, selected: l === C.livello }, p.etichetta(l))))),
      passo('2. Il pomodoro', 'La paga. Cosa ti hanno detto?', chip('Cosa ti hanno detto', 'modo', [['ral', 'La RAL'], ['netto', 'Il netto'], ...(C.livello ? [['minimo', 'Solo il livello']] : [])]), numero),
      passo('3. La misura', null, chip('Orario', 'orario', [['100', 'Tempo pieno'], ['75', '30 ore'], ['50', '20 ore']]), +C.orario < 100 && C.modo === 'ral' && el('p', { className: 'tenue' }, 'Scrivi la RAL vera di queste ore, non quella «a tempo pieno».'), chip('Tipo di contratto', 'tipo', [['fisso', 'Fisso'], ['termine', 'A termine'], ['apprendista', 'Apprendista']]),
        REGOLE[annoOfferta()].under30 && C.tipo === 'fisso' && el('label', { className: 'spunta' }, el('input', { type: 'checkbox', checked: C.giovane, onchange: e => { C.giovane = e.target.checked; conta(); } }), 'È il mio primo contratto fisso e ho meno di 30 anni')),
      passo('4. Gli ingredienti', 'Cosa ti hanno promesso in più?', el('div', { className: 'ingredienti' }, PROMESSE.map(x => { const su = C.sopra.includes(x.id); return el('button', { type: 'button', className: 'ingrediente', ariaPressed: String(su), onclick: () => { C.sopra = su ? C.sopra.filter(k => k !== x.id) : [...C.sopra, x.id]; disegna(); if (!su) { cade(x.id); lui.di(el('b', {}, `${x.nome}. `), `Aggiungo ${x.gusto}. ${x.come}`); } } }, simbolo(x.id), el('span', {}, el('b', {}, x.nome), el('small', {}, su ? 'promesso' : 'aggiungi'))); })),
        C.sopra.includes('pasti') && el('label', { className: 'campo' }, 'Quanto vale un buono pasto?', el('select', { onchange: e => { C.pasti = +e.target.value; conta(); } }, [5, 5.29, 6, 7, 8, 10].map(v => el('option', { value: v, selected: v === C.pasti }, `${euro(v)} al giorno`))))));
    conta();
  }
  const cade = id => { for (const g of condita.querySelectorAll(`[data-id=${id}]`)) g.setAttribute('class', 'cade'); };
  function conta() {
    const r = busta(), p = CONTRATTI[C.ccnl]?.paghe, su = [...C.sopra, ...(r?.extra > 1 ? ['piu'] : []), ...(p?.mensilita === 14 ? ['quattordici'] : [])];
    giro.setAttribute('transform', `scale(${{ 100: 1, 75: 0.87, 50: 0.72 }[C.orario]})`);
    sugo.replaceChildren(...(r ? [c(0, 0, 86, '#a82612'), c(0, 0, 84, '#d9412a')] : []));
    bianca.replaceChildren(...(r ? MOZZARELLA.flatMap(([x, y, q]) => [n('ellipse', { cx: x, cy: y + 1.5, rx: q, ry: q * 0.82, fill: '#f0d3a4' }), n('ellipse', { cx: x, cy: y, rx: q, ry: q * 0.82, fill: '#fff6e3' })]) : []));
    condita.replaceChildren(...(su.length ? POSTI.flatMap(([x, y, a], i) => { if (i % 5 === 4 || (su.length < 3 && i % 2)) return []; const id = su[(i * 3 + Math.floor(i / 8)) % su.length], g = n('g', { 'data-id': id }, FORMA[id]()); return [n('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})` }, g)]; }) : []));
    svg.setAttribute('aria-label', r ? `La pizza dell'offerta: ${su.map(id => INGREDIENTI.find(x => x.id === id).nome).join(', ') || 'pomodoro e mozzarella'}` : 'Solo l\'impasto: manca la paga');
    h.replaceChildren(...(r ? [el('span', { className: 'prima' }, 'In un mese normale, circa'), el('span', { className: 'importo' }, tondo(r.s.campi.netto))] : [el('span', {}, 'Crea la pizza')]));
    lui.di(r ? `Netti. ${r.sotto ? 'Però è sotto il minimo: guarda qui sotto.' : `Sono ${tondo(r.o.ral)} lordi all'anno in ${r.mensilita} mensilità.${p ? '' : ' Le mensilità sono un\'ipotesi: senza contratto non le so.'}`}` : C.cifra ? 'Controlla il numero: per la RAL scrivi tutto l\'anno, per esempio 24000.' : 'Ti hanno fatto un\'offerta? Montala qui e ti dico che busta può uscirne.');
    const lettera = letteraOfferta({ ccnl: C.ccnl, livello: C.livello, tipo: C.tipo, pasti: C.sopra.includes('pasti') ? +C.pasti : 0, promesse: C.sopra.filter(x => x !== 'pasti') });
    sotto.replaceChildren(...(r ? [
      r.sotto && el('div', { className: 'chiedi' }, el('h3', {}, 'Una cosa da chiedere'), el('p', {}, C.livello ? `Il minimo per ${p.etichetta(C.livello)} è ${euro(r.minimo)} al mese${+C.orario < 100 ? ' con queste ore' : ''}. L'offerta fa ${euro(r.lordo)}. Forse il livello o le mensilità sono altri.` : `Il livello più basso di questo contratto parte da ${euro(r.piuBasso)} al mese${+C.orario < 100 ? ' con queste ore' : ''}. L'offerta fa ${euro(r.lordo)}. Forse il contratto è un altro.`)),
      r.forse && el('p', { className: 'nota' }, el('b', {}, `Potrebbe essere: ${p.etichetta(r.forse)}. `), 'È il livello più alto che questa paga copre. Può essere anche uno più basso, con un superminimo: chiedilo.'),
      r.extra > 1 && el('p', { className: 'nota' }, el('b', {}, `${euro(r.extra)} sopra il minimo. `), 'È il superminimo: fatti scrivere se è assorbibile.'),
      r.sconto > 1 && el('p', { className: 'nota' }, el('b', {}, `${tondo(r.sconto)} al mese sono lo sconto under 30. `), `Vale per le buste del ${r.regole}, nel privato. Dillo all'azienda: non può sapere da sola che è il tuo primo contratto fisso.`),
      r.apprendista && REGOLE[r.regole].under30 && el('p', { className: 'nota' }, `Nel ${r.regole} c'è uno sconto sulle tasse per chi firma il primo contratto fisso prima dei 30 anni. Per gli apprendisti non è ancora chiaro: qui non lo conto.`),
      r.apprendista && C.modo === 'minimo' && el('p', { className: 'nota' }, 'Da apprendista ti possono pagare con un livello più basso, o una percentuale: scegli quello di partenza.'),
      el('button', { className: 'primo grande inforna', onclick: () => inforna(r.s, C.tipo, +C.orario) }, 'Inforna: fammi vedere la busta'),
      blocco('Prima di dire sì', el('div', { className: 'nota pronta' }, el('blockquote', {}, lettera), el('button', { onclick: e => copia(lettera, e.currentTarget) }, 'Copia la risposta'))),
      el('p', { className: 'tenue' }, `È una stima con le regole ${annoOfferta()}: mancano le tasse di Regione e Comune, che al primo anno di lavoro di solito non ci sono. Quello che è promesso a voce vale poco: fattelo scrivere.`)] : []).filter(Boolean));
  }
  disegna();
  return [campoBlu(barra(), el('div', { className: 'intro tua' }, h, svg, lui.nodo)), foglio('stretto', modulo, sotto, piede())];
}
