import { euro } from './controlli.js';
import { blocco, campoBlu, el, foglio, peso, perc } from './pezzi.js';
import { allineaPaga, altro, chiediPaga, chiudi } from './facile.js';
import { parla } from './pizzeria.js';
import { FASCE, QUALIFICHE, posizione } from './posizione.js';

const st = { eta: '', qualifica: 'impiegato', ral: '', ore: '40' };
const num = t => { const p = String(t).trim().replace(/[€\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : NaN; };

export function paginaPosizione(barra, piede, dato) {
  if (dato?.ral) { st.ral = String(Math.round(dato.ral)); st.ore = '40'; }
  const h = el('h1', {}), lui = parla(''), risposta = el('div', { className: 'intro', ariaLive: 'polite' }, h, lui.nodo), esito = el('div', { style: 'display:grid;gap:2.7rem' });
  const campo = (nome, k, aiuto, prop = {}) => el('label', { className: 'campo' }, nome, el('input', { type: 'text', inputMode: 'decimal', value: st[k], oninput: e => { st[k] = e.target.value; conta(); }, ...prop }), aiuto && el('small', {}, aiuto));
  const titolo = (prima, grande, frase) => { h.replaceChildren(...[el('span', { className: grande ? 'prima' : '' }, prima), grande && el('span', { className: 'importo' }, grande)].filter(Boolean)); lui.di(frase); };

  function conta() {
    allineaPaga(st);
    const eta = num(st.eta), ral = num(st.ral), ore = num(st.ore);
    if (!(eta >= 15 && eta <= 80) || !(ral >= 1000 && ral <= 500000) || !(ore >= 4 && ore <= 48)) {
      titolo('Quanto prendono gli altri?', '', st.eta && st.ral ? 'Controlla: età fra 15 e 80, lordo di tutto l\'anno, ore a settimana fra 4 e 48.' : 'Due risposte e ti confronto con chi ha la tua età.');
      esito.replaceChildren(); return;
    }
    const p = posizione({ ral, eta, qualifica: st.qualifica, oreSettimana: ore }), s = Math.round(p.scarto), pari = Math.abs(s) < 5;
    titolo(pari ? 'Sei in linea con' : s > 0 ? 'Sei sopra' : 'Sei sotto', pari ? 'gli altri' : `${s > 0 ? '+' : '−'}${Math.abs(s)}%`, `Prendi ${euro(p.tua)} lordi l'ora, contando tutto l'anno: ${Math.round(ral).toLocaleString('it-IT', { useGrouping: 'always' })} €. Fra ${p.plurale} di ${FASCE[p.fascia]}, metà prende meno di circa ${euro(Math.round(p.pari * 10) / 10)} e metà di più.`);
    const righe = [['Tu', p.tua, 'tu'], ...FASCE.map((f, i) => [f, p.eta3[i], i === p.fascia ? 'pari' : ''])], max = Math.max(...righe.map(r => r[1]));
    esito.replaceChildren(...chiudi([
      blocco('Tu e gli altri', el('p', { className: 'tenue' }, `Lordo all'ora. Per ${p.plurale}, la paga che sta esattamente a metà della fila.`),
        el('div', { className: 'gradini-paga' }, righe.map(([n, v, c]) => el('div', { className: c }, el('span', {}, n, c === 'pari' && el('small', {}, 'la tua età')), el('b', {}, (c === 'tu' ? '' : 'circa ') + euro(v)), peso(v / max))))),
      blocco('E in tutto il settore privato?', el('p', {}, p.zona === 'alto' ? `Sei nel gruppo più pagato: solo una persona su dieci supera circa ${euro(Math.round(p.decimi[1] * 10) / 10)} l'ora.` : p.zona === 'basso' ? `Sei nel gruppo meno pagato: nove persone su dieci superano circa ${euro(Math.round(p.decimi[0] * 10) / 10)} l'ora. Controlla che il livello sul cedolino sia quello del lavoro che fai.` : `Sei nella fascia larga di mezzo. Una persona su dieci prende meno di circa ${euro(Math.round(p.decimi[0] * 10) / 10)} l'ora, una su dieci più di ${euro(Math.round(p.decimi[1] * 10) / 10)}.`)),
      blocco('Tredicesima e quattordicesima ci sono?', el('p', {}, `Sì, da tutte e due le parti. Prendo il lordo di un anno, ${Math.round(ral).toLocaleString('it-IT', { useGrouping: 'always' })} €, con dentro anche le mensilità in più, e lo divido per ${(ore * 52).toLocaleString('it-IT', { useGrouping: 'always' })} ore pagate.`), el('p', {}, 'L\'Istat fa uguale: tutta la paga lorda su cui si versano i contributi, divisa per tutte le ore pagate, ferie comprese.')),
      blocco('Quanto fidarsi', el('p', {}, 'Le mediane sono dell\'Istat, anno 2021. Le ho portate a oggi con la crescita delle paghe dei contratti, circa il 13%: è una stima.'),
        el('p', {}, 'Non esistono dati pubblici per ogni singolo mestiere a ogni età: qui conta solo se sei impiegato, operaio o apprendista. Settore, zona, anni di esperienza e titolo di studio pesano molto.'),
        el('p', {}, 'Non dice quanto vali, e non dice se l\'azienda ti paga il giusto: per quello conta il livello del tuo contratto.'))], esito));
  }

  const modulo = el('div', { className: 'blocco' },
    campo('Quanti anni hai?', 'eta', null, { inputMode: 'numeric' }),
    chiediPaga(st, () => conta(), dato),
    altro('Tipo di lavoro e ore.', el('label', { className: 'campo' }, 'Che lavoro fai?', el('select', { onchange: e => { st.qualifica = e.target.value; conta(); } }, QUALIFICHE.map(([id, n]) => el('option', { value: id, selected: id === st.qualifica }, n))), el('small', {}, 'È la «qualifica», scritta in alto sul cedolino.')),
    campo('Ore a settimana', 'ore', '40 è il tempo pieno più comune. Serve per confrontare anche i part-time.')));
  conta();
  return [campoBlu(barra(), risposta), foglio('affianca', modulo, esito, piede())];
}
