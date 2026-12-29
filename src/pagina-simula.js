import { CONTRATTI } from './contratti.js';
import { euro } from './controlli.js';
import { blocco, campoBlu, el, foglio, riga } from './pezzi.js';
import { MESI } from './voci.js';
import { anno, daLivello } from './simula.js';

const tondo = n => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' }) + ' €';
const piu = n => (n >= 0 ? '+' : '−') + tondo(Math.abs(n));
const st = { modo: 'livello', ccnl: 'H011', livello: '4', anni: 0, extra: '', orario: '100', apprendista: false, ral: '', mensilita: 14 };
const num = t => { const p = String(t).trim().replace(/[€%\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : 0; };
const data = d => { const [a, m, g] = d.split('-'); return `${+g === 1 ? '1°' : +g} ${MESI[m - 1]} ${a}`; };

export function paginaSimula(barra, piede, ccnl) {
  if (CONTRATTI[ccnl]?.paghe && st.ccnl !== ccnl) { st.ccnl = ccnl; st.livello = CONTRATTI[ccnl].paghe.solito; }
  const risposta = el('div', { className: 'intro', ariaLive: 'polite' }), esito = el('div', { style: 'display:grid;gap:2.7rem' }), modulo = el('div', { className: 'blocco' });
  const oggi = new Date(), quando = `${oggi.getFullYear()}-${String(oggi.getMonth() + 1).padStart(2, '0')}-${String(oggi.getDate()).padStart(2, '0')}`;
  let p = CONTRATTI[st.ccnl].paghe;
  const campo = (nome, k, aiuto, prop = {}) => el('label', { className: 'campo' }, nome, el('input', { type: 'text', inputMode: 'decimal', value: st[k], oninput: e => { st[k] = e.target.value; conta(); }, ...prop }), aiuto && el('small', {}, aiuto));
  const spunta = () => el('label', { className: 'spunta' }, el('input', { type: 'checkbox', checked: st.apprendista, onchange: e => { st.apprendista = e.target.checked; conta(); } }), 'Sono apprendista');

  function disegnaModulo() {
    const scheda = (id, nome) => el('button', { type: 'button', ariaPressed: String(st.modo === id), className: st.modo === id ? 'primo' : '', onclick: () => { st.modo = id; disegnaModulo(); conta(); } }, nome);
    modulo.replaceChildren(el('div', { className: 'coppia', style: 'margin-bottom:.4rem' }, scheda('livello', 'So il livello'), scheda('ral', 'So la RAL')),
      ...(st.modo === 'livello' ? [
        el('label', { className: 'campo' }, 'Contratto', el('select', { onchange: e => { st.ccnl = e.target.value; p = CONTRATTI[st.ccnl].paghe; st.livello = p.solito; disegnaModulo(); conta(); } }, Object.entries(CONTRATTI).filter(([, c]) => c.paghe).map(([k, c]) => el('option', { value: k, selected: k === st.ccnl }, `${c.nome}, ${k}`))), el('small', {}, 'Lavori tramite agenzia? Scegli quello dell\'azienda dove lavori.')),
        el('label', { className: 'campo' }, 'Livello', el('select', { onchange: e => { st.livello = e.target.value; conta(); } }, p.ordine.map(l => el('option', { value: l, selected: l === st.livello }, p.etichetta(l))), el('small', {}, 'È scritto in alto sul cedolino o nella lettera di assunzione.'))),
        el('label', { className: 'campo' }, 'Anni compiuti in questa azienda', el('select', { onchange: e => { st.anni = +e.target.value; conta(); } }, Array.from({ length: 36 }, (_, i) => el('option', { value: i, selected: i === st.anni }, i === 0 ? 'Meno di uno' : i)))),
        campo('Superminimo, se ce l\'hai', 'extra', 'Tutto quello che ti danno in più del minimo, ogni mese: superminimo, integrazioni, indennità fisse. Lordo, a tempo pieno.', { placeholder: '0' }),
        campo('Orario in percentuale', 'orario', '100 è tempo pieno, 50 è metà.'), spunta(),
        st.apprendista && el('small', { className: 'tenue' }, 'Scegli il livello con cui ti pagano adesso: può essere più basso di quello a cui arriverai.')].filter(Boolean)
        : [campo('RAL, cioè il lordo di tutto l\'anno', 'ral', 'È la cifra che ti dicono al colloquio.', { placeholder: 'Per esempio 24000' }),
          el('label', { className: 'campo' }, 'In quante mensilità?', el('select', { onchange: e => { st.mensilita = +e.target.value; conta(); } }, [[12, '12'], [13, '13, con la tredicesima'], [14, '14, anche con la quattordicesima']].map(([v, t]) => el('option', { value: v, selected: v === st.mensilita }, t))), el('small', {}, 'Lo decide il CCNL. Chiedilo: a parità di RAL cambia quanto ti arriva ogni mese.')), spunta()]));
  }

  // La risposta sta in alto, nel campo blu; quello che la spiega sta sotto i comandi.
  const rispondi = (prima, grande, frase) => risposta.replaceChildren(el('h1', {}, el('span', { className: 'prima' }, prima), grande && el('span', { className: 'importo' }, grande)), ...(frase ? [el('p', { className: 'frase' }, frase)] : []));
  function conta() {
    const extra = num(st.extra), orario = num(st.orario), ral = num(st.ral);
    let o, r = null;
    if (st.modo === 'ral') {
      if (!(ral >= 1000 && ral <= 500000)) { rispondi('Che busta ti aspetta?', '', st.ral ? 'Scrivi il lordo di tutto l\'anno, per esempio 24000.' : 'Scrivi la RAL che ti hanno proposto e ti dico quanto ti arriva.'); esito.replaceChildren(); return; }
      o = anno({ ral, mensilita: st.mensilita, apprendista: st.apprendista });
    } else {
      if (!(extra >= 0 && extra < 20000 && orario >= 10 && orario <= 100)) { rispondi('Controlla i numeri', '', 'L\'orario va da 10 a 100, l\'extra non può essere negativo.'); esito.replaceChildren(); return; }
      r = daLivello({ ...st, extra, orario, quando }); o = r.oggi;
    }
    rispondi('In un mese normale, circa', tondo(o.mese), `Netti. Il lordo è ${euro(o.lordoMese)} per ${o.mensilita} mensilità, cioè una RAL di ${tondo(o.ral)}.${r ? r.scatti ? ` Dentro ${r.scatti === 1 ? 'c\'è uno scatto' : `ci sono ${r.scatti} scatti`} di anzianità.` : ' Ancora nessuno scatto di anzianità.' : ''}`);
    esito.replaceChildren(...[
      ...(r ? [cambia(r)] : []),
      blocco('Il tuo anno, busta per busta', calendario(o), o.mensilita > 12 && el('p', { className: 'tenue' }, `${o.mensilita === 14 ? 'Le mensilità in più sono più leggere' : 'La tredicesima è più leggera'} di un mese normale: gli sconti sulle tasse li hai già usati negli altri dodici mesi.`)),
      blocco('È una stima', el('p', {}, 'Mancano le tasse di Regione e Comune: al primo anno di lavoro di solito non ci sono, poi tolgono ancora qualcosa ogni mese. Non conto altri redditi, familiari a carico, straordinari o fondi.'),
        el('p', {}, `Vale per un anno intero di lavoro, con le regole fiscali 2026.${r ? ` Minimi in vigore dal ${data(r.dal)}, ${p.avviso}.` : ''}`)),
    ]);
  }

  function calendario(o) {
    const max = o.mese + o.extra;
    return el('ol', { className: 'anno' }, MESI.map((m, i) => {
      const nome = o.mensilita === 14 && i === (st.modo === 'ral' ? 7 : p.mese14) - 1 ? (st.modo === 'ral' ? 'quattordicesima' : p.nome14) : o.mensilita > 12 && i === 11 ? 'tredicesima' : '';
      const x = nome ? o.extra : 0;
      return el('li', {}, el('span', {}, m[0].toUpperCase() + m.slice(1)), el('span', { className: 'stecca', ariaHidden: 'true' }, el('i', { style: `width:${o.mese / max * 100}%` }), x > 0 && el('i', { style: `width:${x / max * 100}%` })), el('b', {}, tondo(o.mese + x)), nome && el('small', {}, nome === 'premio annuo' ? 'con il premio annuo' : `con la ${nome}`));
    }));
  }

  function cambia(r) {
    const testo = c => c.id === 'scatto' ? ['Prossimo scatto di anzianità', `${c.fra === 1 ? 'Entro un anno' : `Fra ${c.fra} anni o meno`}. È il numero ${c.numero} su ${p.scatti.massimo}: ne arriva uno ogni ${p.scatti.ogniAnni} anni. ${p.scatti.dove}`]
      : c.id === 'livello' ? [`Se passi a: ${p.etichetta(c.livello)}`, 'Non arriva da solo: dipende dalle mansioni che fai. Se hai un superminimo assorbibile, l\'aumento può mangiarselo.']
      : [`Aumento del contratto dal ${data(c.dal)}`, 'È già firmato e vale per tutti. Il netto è calcolato con le tasse 2026: quelle nuove potrebbero cambiarlo.'];
    return blocco('Cosa la fa salire', el('p', { className: 'tenue' }, 'Netto in più al mese, rispetto a oggi.'),
      el('div', { className: 'righe' }, r.casi.map(c => riga(testo(c)[0], el('b', { className: 'piu' }, piu(c.mese - r.oggi.mese)), el('p', {}, testo(c)[1]), el('p', {}, `Lordo al mese ${euro(c.lordoMese)}, RAL ${tondo(c.ral)}, netto circa ${tondo(c.mese)}.`)))));
  }

  disegnaModulo(); conta();
  return [campoBlu(barra(), risposta), foglio('affianca', modulo, esito, piede())];
}
