// Prima impatto: poche domande e una risposta. Quello che serve solo a chi vuole approfondire sta chiuso.
import { blocco, el, riga } from './pezzi.js';
import { anno } from './simula.js';

const num = t => { const p = String(t).trim().replace(/[€%\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : 0; };

// Le domande in più: chiuse, con scritto cosa c'è dentro.
export const altro = (cosa, ...x) => el('details', { className: 'altro' }, el('summary', {}, el('span', {}, Array.isArray(cosa) ? cosa[0] : 'Rendilo più preciso', el('small', {}, Array.isArray(cosa) ? cosa[1] : cosa))), el('div', { className: 'blocco' }, x));
export function ridisegna(dove, nodi) {
  const aperto = dove.querySelector('.altro')?.open;
  dove.replaceChildren(...nodi.flat(Infinity).filter(Boolean));
  const d = dove.querySelector('.altro'); if (d && aperto) d.open = true;
}
// Le spiegazioni: resta aperto solo il primo grafico, il resto diventa un elenco di righe da toccare.
export function chiudi(nodi, vecchio) {
  const aperti = [...(vecchio?.querySelectorAll('details.chiuso[open]') || [])].map(d => d.dataset.t), su = [], giu = [];
  const metti = (t, n) => { const d = riga(t, null, n); d.classList.add('chiuso'); d.dataset.t = t; d.open = aperti.includes(t); giu.push(d); };
  for (const n of nodi.flat(Infinity).filter(Boolean)) {
    const grafico = !giu.length && !su.some(x => x.matches('section:not(.verdetto)')) && n.querySelector(':scope > .gradini-paga, :scope > .scatole33, :scope > .barre');
    if (n.matches('section.blocco:not(.verdetto)') && !grafico) { const h = n.querySelector(':scope > h2'), t = h.textContent; h.remove(); metti(t, n); }
    else if (n.matches('p.tenue')) metti('Da dove viene la stima', n);
    else su.push(n);
  }
  return [...su, giu.length > 0 && blocco('Se vuoi capire meglio', el('div', { className: 'righe' }, giu))].filter(Boolean);
}

// Dal netto di un mese normale al lordo annuo, cercando per tentativi: è lo stesso conto del simulatore, al contrario.
export function ralDalNetto(netto, mensilita = 13, apprendista = false) {
  let giu = 1000, su = 500000;
  for (let i = 0; i < 40; i++) { const m = (giu + su) / 2; anno({ ral: m, mensilita, apprendista }).mese < netto ? giu = m : su = m; }
  return Math.round(su);
}
// Una paga sola per tutti gli strumenti: scritta una volta, resta finché la pagina è aperta.
const PAGA = { modo: 'netto', netto: '', ral: '', mensilita: 13 };
export const mensilitaScelte = st => +st.mensilita || PAGA.mensilita;
export function allineaPaga(st) {
  if (PAGA.modo === 'netto') { const n = num(PAGA.netto); st.ral = n >= 100 && n <= 20000 ? String(ralDalNetto(n, mensilitaScelte(st), !!st.apprendista)) : PAGA.netto.trim() ? '0' : ''; } else st.ral = PAGA.ral;
}
export function chiediPaga(st, conta, dato) {
  // la stima della busta entra una volta sola: se la persona la corregge, vale la correzione
  if (dato && PAGA.da !== dato) {
    if (dato.ral) Object.assign(PAGA, { modo: 'lordo', ral: String(Math.round(dato.ral)) });
    if (dato.mensilita) PAGA.mensilita = dato.mensilita;
    PAGA.da = dato;
  }
  const scatola = el('div', { className: 'paga' });
  const disegna = () => {
    const netto = PAGA.modo === 'netto', k = netto ? 'netto' : 'ral';
    const scheda = (id, t) => el('button', { type: 'button', ariaPressed: String(PAGA.modo === id), onclick: () => { if (PAGA.modo === id) return; if (id === 'lordo' && num(st.ral) > 0) PAGA.ral = st.ral; PAGA.modo = id; disegna(); conta(); } }, t);
    scatola.replaceChildren(el('span', { className: 'domanda' }, 'Quanto prendi?'), el('div', { className: 'scelte' }, scheda('netto', 'Netto al mese'), scheda('lordo', 'Lordo all\'anno')),
      el('input', { type: 'text', inputMode: 'decimal', ariaLabel: netto ? 'Netto al mese' : 'Lordo di tutto l\'anno (RAL)', value: PAGA[k], placeholder: netto ? 'Per esempio 1500' : 'Per esempio 24000', oninput: e => { PAGA[k] = e.target.value; conta(); } }),
      // il netto di un mese da solo non basta: con 14 mensilità l'anno vale di più. Dove lo strumento le chiede già, non si ripete
      ...(netto && !('mensilita' in st) ? [el('span', { className: 'domanda' }, 'Quante mensilità all\'anno?'), el('div', { className: 'scelte' }, [[12, '12'], [13, '13'], [14, '14']].map(([v, t]) => el('button', { type: 'button', ariaLabel: `${v} mensilità`, ariaPressed: String(PAGA.mensilita === v), onclick: () => { PAGA.mensilita = v; disegna(); conta(); } }, t))), el('small', { className: 'tenue' }, `Scrivi il netto di un mese normale: ${PAGA.mensilita === 12 ? 'niente tredicesima, conto 12 mesi' : PAGA.mensilita === 13 ? 'la tredicesima l\'aggiungo io' : 'tredicesima e quattordicesima le aggiungo io'}.${dato?.mensilita ? ` Il tuo contratto ne paga ${dato.mensilita}.` : ''}`)] : []),
      ...(dato?.ral && !netto ? [el('small', { className: 'tenue' }, dato.nota)] : []));
  };
  disegna();
  return scatola;
}
