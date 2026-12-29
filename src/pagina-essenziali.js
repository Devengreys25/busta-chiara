// «I dati che contano»: la comanda. Quello che ho trovato ha la spunta, quello che manca si scrive qui.
import { A_MANO, CONTRATTI } from './contratti.js';
import { datiCheContano, scrivi } from './essenziali.js';
import { el } from './pezzi.js';
import { parla } from './pizzeria.js';
import { MESI } from './voci.js';

const leggiNum = t => { const p = t.trim().replace(/[€\s]/g, ''); return !p ? NaN : Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p); };
const elenco = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0]);

export function comanda(s, aggiorna, { chiusa = false } = {}) {
  const dati = datiCheContano(s), mancano = dati.filter(d => !d.ho), dubbi = dati.filter(d => d.conferma), ho = dati.length - mancano.length;
  const minuscolo = d => d.nome[0].toLowerCase() + d.nome.slice(1);
  const inizio = [mancano.length === 1 ? `Sulla busta non trovo ${minuscolo(mancano[0])}. Tocca la riga e dimmelo tu.` : mancano.length ? `Sulla busta non trovo ${elenco(mancano.map(minuscolo))}. Tocca le righe col punto di domanda e dimmelo tu.`
    : dubbi.length ? 'Ho tutto. Il contratto l\'ho capito dal nome: controlla che sia proprio il tuo.' : 'Ho tutto quello che serve. Se un numero non è uguale al tuo foglio, toccalo e correggilo.'];
  const lui = parla(...inizio), righe = []; let scelto = null;
  const salva = (id, v) => { scrivi(s, id, v); aggiorna(); };
  const modulo = d => {
    const avviso = el('p', { role: 'alert', hidden: true }), male = t => { avviso.textContent = t; avviso.hidden = false; };
    const bottone = el('button', { type: 'submit', className: 'primo' }, d.ho && !d.conferma ? 'Correggi' : d.conferma ? 'È questo' : 'Fatto');
    const form = (campi, valore) => el('form', { onsubmit: e => { e.preventDefault(); const v = valore(); if (v !== null) salva(d.id, v); } }, campi, avviso, bottone);
    const scelta = (nome, voci, scelta0, vuota) => el('select', { ariaLabel: nome }, el('option', { value: '' }, vuota), voci.map(([k, t]) => el('option', { value: k, selected: k === scelta0 }, t)));
    if (d.id === 'mese') { const m = scelta('Mese della busta', MESI.map((x, i) => [String(i + 1), x]), String(s.mese || ''), 'Mese'), a = el('input', { type: 'text', inputMode: 'numeric', ariaLabel: 'Anno della busta', value: s.anno || '2026' }); return form(el('div', { className: 'coppia' }, m, a), () => (m.value && /^20\d\d$/.test(a.value.trim()) ? { mese: +m.value, anno: +a.value } : (male('Scegli il mese e scrivi l\'anno, per esempio 2026.'), null))); }
    if (d.id === 'contratto') { const x = scelta('Il mio contratto', Object.entries(CONTRATTI).filter(([k]) => k !== A_MANO).sort((p, q) => p[1].nome.localeCompare(q[1].nome)).map(([k, c]) => [k, `${c.nome}, ${k}`]), s.ccnl, 'Scegli il contratto'); return form(x, () => x.value || (male('Scegline uno. Se non è in elenco, lascia così.'), null)); }
    if (d.id === 'livello') { const p = CONTRATTI[s.ccnl]?.paghe; if (!p) return el('p', { className: 'aiuto' }, 'Prima dimmi il contratto: ogni contratto ha i suoi livelli.'); const x = scelta('Il mio livello', p.ordine.map(l => [l, p.etichetta(l)]), s.livello, 'Scegli il livello'); return form(x, () => x.value || (male('Scegli un livello.'), null)); }
    const n = el('input', { type: 'text', inputMode: 'decimal', ariaLabel: d.nome, value: d.valore === undefined ? '' : d.valore.toLocaleString('it-IT', { minimumFractionDigits: 2, useGrouping: false }), placeholder: d.id === 'ferie' ? '96' : 'Per esempio 1650,00' });
    if (d.id === 'ferie') { const u = el('select', { ariaLabel: 'Ore o giorni' }, el('option', { value: 'ore' }, 'ore'), el('option', { value: 'giorni' }, 'giorni')); return form(el('div', { className: 'coppia' }, n, u), () => { const v = leggiNum(n.value), ore = u.value === 'ore' ? v : v * 8; return Number.isFinite(v) && Math.abs(ore) <= 1200 ? { ore, eranoOre: u.value === 'ore' } : (male('Scrivi solo il numero, per esempio 96.'), null); }); }
    return form(n, () => { const v = leggiNum(n.value); return v >= (d.id === 'tasse' ? 0 : 1) && v < 100000 ? v : (male('Un numero non si legge. Scrivilo così: 1234,56'), null); });
  };
  const nodi = dati.map(d => {
    const posto = el('div', { className: 'risposta', hidden: true });
    const b = el('button', { type: 'button', className: 'contatore' + (d.ho ? '' : ' manca'), ariaPressed: 'false', onclick: () => {
      scelto = scelto === d.id ? null : d.id;
      for (const r of righe) { const suo = r.b.dataset.id === scelto; r.b.ariaPressed = String(suo); r.posto.hidden = !suo; r.posto.replaceChildren(...(suo ? [modulo(r.d)] : [])); }
      if (scelto) lui.di(el('b', {}, `${d.nome}. `), `${d.serve} ${d.conferma ? 'L\'ho capito dal nome scritto sulla busta: altri contratti hanno nomi simili, quindi conferma.' : d.circa ? 'Sulla busta non è scritta come totale: l\'ho ricavata dalle righe.' : ''} `, el('b', {}, 'Dove sta: '), d.dove); else lui.di(...inizio);
    } }, el('i', { ariaHidden: 'true' }, d.ho && !d.conferma ? '✓' : '?'), el('span', {}, el('b', {}, d.nome), d.conferma ? el('small', {}, 'Da confermare') : d.circa ? el('small', {}, 'Ricavata dalle righe') : null), el('strong', {}, d.ho ? d.testo : 'Scrivi'));
    b.dataset.id = d.id; righe.push({ b, d, posto }); return [b, posto];
  });
  return el('details', { className: 'altro comanda', open: !chiusa && mancano.length + dubbi.length > 0 }, el('summary', {}, el('span', {}, 'I dati che contano', el('small', {}, mancano.length ? `Ne ho ${ho} su ${dati.length}. ${mancano.length === 1 ? 'Uno me lo dici tu?' : 'Gli altri me li dici tu?'}` : dubbi.length ? 'Ci sono tutti, uno è da confermare.' : `Ci sono tutti e ${dati.length}.`))),
    el('div', { className: 'sala tavolo' }, lui.nodo, el('div', { className: 'calendario foglio-origine' }, el('div', {}, nodi))));
}
