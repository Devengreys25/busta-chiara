import { CONTRATTI } from './contratti.js';
import { blocco, campoBlu, el, foglio, perc, peso } from './pezzi.js';
import { QUALIFICA } from './livelli.js';
import { FASCE, QUALIFICHE, posizione } from './posizione.js';
import { fraQuanto, ralDaBusta } from './stipendio.js';
import { tondo } from './strumento.js';
import { MESI } from './voci.js';

const st = { fascia: null, anni: 0, salto: 0, fra: 1 };
// replaceChildren scriverebbe «false» per i pezzi che non servono.
const metti = (dove, ...x) => dove.replaceChildren(...x.flat().filter(Boolean));
const elenca = x => (x.length > 1 ? `${x.slice(0, -1).join(', ')} e ${x.at(-1)}` : x[0]);
const centinaia = n => tondo(Math.round(n / 100) * 100);

export function paginaStipendio({ barra, piede, s, indietro, simula, livelli }) {
  const r = ralDaBusta(s), p = CONTRATTI[s?.ccnl]?.paghe;
  if (!r) return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, 'La RAL non riesco a stimarla'), el('p', { className: 'frase' }, 'In questa busta non trovo la paga base. Puoi scriverla tu nel simulatore.'))), foglio('stretto', el('button', { className: 'primo', onclick: simula }, 'Apri il simulatore'), piede())];
  let qualifica = s.qualifica || 'impiegato', livello = p && (s.livello || p.solito);
  st.salto = 0;
  const quando = s.mese && s.anno ? `${s.anno}-${String(s.mese).padStart(2, '0')}-01` : new Date().toISOString().slice(0, 8) + '01';
  const scelte = (nome, lista, ora, scegli) => el('div', { className: 'scelte', role: 'group', ariaLabel: nome }, lista.map(([v, t]) => el('button', { type: 'button', ariaPressed: String(v === ora), onclick: () => scegli(v) }, t)));
  const altri = el('div', { className: 'blocco', ariaLive: 'polite' }), futuro = el('div', { className: 'blocco' });

  function disegnaAltri() {
    const righe = [el('h2', {}, 'Rispetto agli altri'), el('b', {}, 'Quanti anni hai?'), scelte('La tua età', FASCE.map((f, i) => [i, f.replace(' anni', '').replace(' e più', '+')]), st.fascia, v => { st.fascia = v; disegnaAltri(); }),
      el('b', {}, 'Che lavoro fai?'), scelte('Il tuo lavoro', QUALIFICHE, qualifica, v => { qualifica = v; disegnaAltri(); }), el('p', { className: 'nota' }, QUALIFICA[qualifica], ' Non è una classifica: a pari livello, in molti contratti il minimo è lo stesso.'),
      s.qualifica && el('small', { className: 'tenue' }, 'Il lavoro l\'ho letto sulla busta. L\'età no: è scritta nel codice fiscale, e quello non lo guardo.')];
    if (st.fascia !== null) {
      const x = posizione({ ral: r.ral, eta: [22, 40, 55][st.fascia], qualifica }), anno = o => o * 2080, scarto = Math.round(x.scarto), minimo = p && p.tabelle.filter(t => t.dal <= quando && t.livelli[livello]).at(-1)?.livelli[livello] * p.mensilita;
      const barre = [['Tu', r.ral, 'tu'], ...x.eta3.map((o, i) => [i === st.fascia ? `La tua età, ${FASCE[i]}` : FASCE[i], anno(o), i === st.fascia ? 'pari' : '']), minimo && s.livello && [`Il minimo del ${p.etichetta(livello).replace(/^L/, 'l')}`, minimo, '']].filter(Boolean), max = Math.max(...barre.map(b => b[1]));
      righe.push(el('p', { className: 'verdetto-grande' }, Math.abs(scarto) < 5 ? 'Sei in linea.' : `Prendi circa il ${Math.abs(scarto)}% ${scarto > 0 ? 'in più' : 'in meno'}.`),
        el('p', {}, `Fra ${x.plurale} di ${FASCE[st.fascia]}, metà prende meno di circa ${centinaia(anno(x.pari))} l'anno e metà di più.`),
        el('div', { className: 'gradini-paga' }, barre.map(([n, v, c]) => el('div', { className: c }, el('span', {}, n), el('b', {}, centinaia(v)), peso(v / max)))),
        el('p', { className: 'tenue' }, 'È la mediana, non la media: poche paghe altissime non la spostano. Dati Istat 2021 portati a oggi, a tempo pieno e senza distinguere settore, città o mestiere preciso.'));
    }
    metti(altri, ...righe);
  }

  function disegnaFuturo() {
    if (!p) { futuro.replaceChildren(el('h2', {}, 'E fra qualche anno?'), el('p', {}, 'Di questo contratto non ho la tabella, quindi non conosco scatti e aumenti. Puoi scriverli tu.'), el('button', { onclick: simula }, 'Apri il simulatore')); return; }
    const i = p.ordine.indexOf(livello), tab = l => p.tabelle.filter(t => t.livelli[l]).at(-1).livelli[l];
    // i livelli sopra: solo quelli che pagano di più, nello stesso elenco
    const sopra = []; for (let k = i - 1, ora = tab(livello); k >= 0; k--) { const v = tab(p.ordine[k]); if (v < ora) break; if (v > ora) { sopra.push(p.ordine[k]); ora = v; } }
    const sotto = []; for (let k = i + 1, ora = tab(livello); k < p.ordine.length; k++) { const v = tab(p.ordine[k]); if (v > ora) break; if (v < ora) { sotto.push(p.ordine[k]); ora = v; } }
    st.salto = Math.max(-sotto.length, Math.min(st.salto, sopra.length));
    const nuovo = st.salto > 0 ? sopra[st.salto - 1] : st.salto < 0 ? sotto[-st.salto - 1] : livello;
    const uscita = el('div', { className: 'domani', ariaLive: 'polite' });
    const mostra = () => {
      const x = fraQuanto({ ral: r.ral, ccnl: s.ccnl, livello, nuovo, anni: st.anni, mesi: st.fra * 12, quando, apprendista: qualifica === 'apprendista' });
      const perche = [x.scatti > 0 && (x.scatti === 1 ? 'uno scatto' : `${x.scatti} scatti`), x.aumenti > 0 && (x.aumenti === 1 ? 'un aumento del contratto' : `${x.aumenti} aumenti del contratto`), x.livello && (st.salto > 0 ? 'il livello nuovo' : 'il livello più basso')].filter(Boolean), [a, m] = x.data.split('-');
      metti(uscita, el('span', {}, st.fra ? `${MESI[m - 1][0].toUpperCase()}${MESI[m - 1].slice(1)} ${a}, in un mese normale` : 'Adesso, in un mese normale'), el('b', { className: 'grande-numero' }, tondo(x.mese)),
        el('p', {}, el('b', { className: x.piu > 0 ? 'piu' : '' }, `${x.piu >= 0 ? '+' : '−'}${tondo(Math.abs(x.piu))} al mese`), perche.length ? `, per ${elenca(perche)}. RAL circa ${centinaia(x.ral)}.` : '. Non è cambiato niente: né scatti né aumenti.'),
        !x.sa && st.anni + st.fra >= p.scatti.ogniAnni && el('p', { className: 'tenue' }, 'Gli scatti non ci sono: di questo contratto non so quanto valgono. La cifra vera può essere più alta.'));
      etichetta.textContent = st.fra === 0 ? 'Adesso' : st.fra === 1 ? 'Fra un anno' : `Fra ${st.fra} anni`; cursore.setAttribute('aria-valuetext', etichetta.textContent);
      cursore.style.setProperty('--fatto', st.fra * 10 + '%');
    };
    const etichetta = el('b', {}), cursore = el('input', { type: 'range', min: 0, max: 10, step: 1, oninput: e => { st.fra = +e.target.value; mostra(); } }); cursore.value = st.fra; cursore.setAttribute('aria-label', 'Fra quanti anni');
    const passo = (nome, valore, giu, su, puoGiu, puoSu) => el('div', { className: 'passo' }, el('span', {}, nome, el('b', {}, valore)), el('button', { type: 'button', disabled: !puoGiu, ariaLabel: `${nome}: meno`, onclick: giu }, '−'), el('button', { type: 'button', disabled: !puoSu, ariaLabel: `${nome}: più`, onclick: su }, '+'));
    metti(futuro, el('h2', {}, 'E fra qualche anno?'), uscita, etichetta, cursore,
      passo('Da quanto sei lì', st.anni === 0 ? 'Meno di un anno' : st.anni === 1 ? 'Un anno' : `${st.anni} anni`, () => { st.anni--; disegnaFuturo(); }, () => { st.anni++; disegnaFuturo(); }, st.anni > 0, st.anni < 40),
      passo('Livello', st.salto ? `${p.etichetta(nuovo)}, da ${p.etichetta(livello).replace(/^L/, 'l')}` : p.etichetta(livello), () => { st.salto--; disegnaFuturo(); }, () => { st.salto++; disegnaFuturo(); }, st.salto > -sotto.length, st.salto < sopra.length),
      st.salto < 0 && el('p', { className: 'nota' }, 'Serve per confrontare. Se ti spostano a un lavoro di livello più basso, di norma livello e paga restano i tuoi.'),
      s.livello && el('button', { type: 'button', onclick: livelli }, 'Cosa fa chi sta sugli altri livelli?'),
      !s.livello && el('label', { className: 'campo' }, 'Il tuo livello di adesso', el('select', { onchange: e => { livello = e.target.value; st.salto = 0; disegnaFuturo(); disegnaAltri(); } }, p.ordine.map(l => el('option', { value: l, selected: l === livello }, p.etichetta(l)))), el('small', {}, 'Sulla busta non l\'ho trovato: sceglilo tu.')),
      el('p', { className: 'tenue' }, `Uno scatto è un ingrediente in più, solo perché resti: ne arriva uno ogni ${p.scatti.ogniAnni} anni${p.scatti.massimo ? `, al massimo ${p.scatti.massimo}` : ''}. Conto solo gli aumenti già firmati: i prossimi rinnovi e le tasse future non si possono sapere.${s.agenzia ? ' Con un\'agenzia gli scatti dipendono da come contano la tua anzianità: chiedilo.' : ''}`));
    mostra();
  }
  disegnaAltri(); disegnaFuturo();
  const come = { ore: `Viene dalla tua paga a ore, a tempo pieno: circa ${tondo(r.mese)} al mese`, mese: `Viene dalla paga fissa di questa busta: ${tondo(r.mese)} al mese`, lordo: `Non trovo la paga base, quindi uso tutto il lordo del mese, ${tondo(r.mese)}. È una stima larga` }[r.modo];
  return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, el('span', { className: 'prima' }, 'La tua RAL, il lordo di un anno, è circa'), el('span', { className: 'importo' }, centinaia(r.ral))),
    el('p', { className: 'frase' }, `${come}, per ${r.mensilita.toLocaleString('it-IT')} mensilità${r.certe ? '' : ' (il contratto non lo conosco: se hai anche la quattordicesima è più alta)'}. Straordinari e premi non ci sono.`), el('button', { onclick: indietro, style: 'justify-self:start' }, 'Torna alla busta'))),
    foglio('affianca', altri, futuro, piede())];
}
