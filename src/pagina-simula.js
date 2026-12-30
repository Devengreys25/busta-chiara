import { A_MANO, CONTRATTI, conPaghe } from './contratti.js';
import { tabellaMia } from './pagine-strumenti.js';
import { euro } from './controlli.js';
import { blocco, campoBlu, el, foglio, gradini, perc, peso, riga } from './pezzi.js';
import { altro, chiudi, ridisegna } from './facile.js';
import { parla } from './pizzeria.js';
import { MESI } from './voci.js';
import { ANNO_REGOLE, anno, daLivello, futuro, tabella, vecchia } from './simula.js';

const tondo = n => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' }) + ' €';
const piu = n => (n >= 0 ? '+' : '−') + tondo(Math.abs(n));
const st = { modo: 'livello', ccnl: 'H011', livello: '4', anni: 0, extra: '', orario: '100', apprendista: false, ral: '', mensilita: 14 };
const num = t => { const p = String(t).trim().replace(/[€%\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : 0; };
const data = d => { const [a, m, g] = d.split('-'); return `${+g === 1 ? '1°' : +g} ${MESI[m - 1]} ${a}`; };

export function paginaSimula(barra, piede, ccnl, posiziona, piva, livello) {
  if (CONTRATTI[ccnl]?.paghe && st.ccnl !== ccnl) { st.ccnl = ccnl; st.livello = CONTRATTI[ccnl].paghe.solito; }
  if (livello && CONTRATTI[ccnl]?.paghe) st.livello = livello;
  if (ccnl && !CONTRATTI[ccnl]?.paghe) { st.ccnl = A_MANO; st.livello = 'mio'; }
  const h = el('h1', {}), lui = parla(''), risposta = el('div', { className: 'intro', ariaLive: 'polite' }, h, lui.nodo), esito = el('div', { style: 'display:grid;gap:2.7rem' }), modulo = el('div', { className: 'blocco' });
  const oggi = new Date(), quando = `${oggi.getFullYear()}-${String(oggi.getMonth() + 1).padStart(2, '0')}-${String(oggi.getDate()).padStart(2, '0')}`;
  let p = CONTRATTI[st.ccnl].paghe;
  const campo = (nome, k, aiuto, prop = {}) => el('label', { className: 'campo' }, nome, el('input', { type: 'text', inputMode: 'decimal', value: st[k], oninput: e => { st[k] = e.target.value; conta(); }, ...prop }), aiuto && el('small', {}, aiuto));
  const spunta = () => el('label', { className: 'spunta' }, el('input', { type: 'checkbox', checked: st.apprendista, onchange: e => { st.apprendista = e.target.checked; conta(); } }), 'Sono apprendista');

  function disegnaModulo() {
    const scheda = (id, nome) => el('button', { type: 'button', ariaPressed: String(st.modo === id), className: st.modo === id ? 'primo' : '', onclick: () => { st.modo = id; disegnaModulo(); conta(); } }, nome);
    ridisegna(modulo, [el('div', { className: 'coppia', style: 'margin-bottom:.4rem' }, scheda('livello', 'So il livello'), scheda('ral', 'So la RAL')),
      ...(st.modo === 'livello' ? [
        el('label', { className: 'campo' }, 'Contratto', el('select', { onchange: e => { st.ccnl = e.target.value; p = CONTRATTI[st.ccnl].paghe; st.livello = p.solito; disegnaModulo(); conta(); } }, [...conPaghe, [A_MANO, CONTRATTI[A_MANO]]].map(([k, c]) => el('option', { value: k, selected: k === st.ccnl }, k === A_MANO ? c.nome : `${c.nome}, ${k}`)))),
        st.ccnl === A_MANO ? tabellaMia(conta) : el('label', { className: 'campo' }, 'Livello', el('select', { onchange: e => { st.livello = e.target.value; conta(); } }, p.ordine.map(l => el('option', { value: l, selected: l === st.livello }, p.etichetta(l))))),
        altro('Anni in azienda, superminimo, orario.', el('small', { className: 'tenue' }, 'Lavori con un\'agenzia? Scegli il contratto dell\'azienda dove lavori. Il livello è scritto in alto sul cedolino.'), el('label', { className: 'campo' }, 'Anni compiuti in questa azienda', el('select', { onchange: e => { st.anni = +e.target.value; conta(); } }, Array.from({ length: 36 }, (_, i) => el('option', { value: i, selected: i === st.anni }, i === 0 ? 'Meno di uno' : i)))),
        campo('Superminimo, se ce l\'hai', 'extra', 'Tutto quello che ti danno in più del minimo, ogni mese: superminimo, integrazioni, indennità fisse. Lordo, a tempo pieno.', { placeholder: '0' }),
        campo('Orario in percentuale', 'orario', '100 è tempo pieno, 50 è metà.'), spunta(),
        st.apprendista && el('small', { className: 'tenue' }, 'Scegli il livello con cui ti pagano adesso: può essere più basso di quello a cui arriverai.'))]
        : [campo('RAL, cioè il lordo di tutto l\'anno', 'ral', 'È la cifra che ti dicono al colloquio.', { placeholder: 'Per esempio 24000' }),
          altro('Mensilità, apprendistato.', el('label', { className: 'campo' }, 'In quante mensilità?', el('select', { onchange: e => { st.mensilita = +e.target.value; conta(); } }, [[12, '12'], [13, '13, con la tredicesima'], [14, '14, anche con la quattordicesima']].map(([v, t]) => el('option', { value: v, selected: v === st.mensilita }, t))), el('small', {}, 'Lo decide il CCNL. Chiedilo: a parità di RAL cambia quanto ti arriva ogni mese.')), spunta())])]);
  }

  // La risposta sta in alto, nel campo blu; quello che la spiega sta sotto i comandi.
  const rispondi = (prima, grande, frase) => { h.replaceChildren(...[el('span', { className: grande ? 'prima' : '' }, prima), grande && el('span', { className: 'importo' }, grande)].filter(Boolean)); lui.di(frase); };
  function conta() {
    const extra = num(st.extra), orario = num(st.orario), ral = num(st.ral);
    let o, r = null;
    if (st.modo === 'ral') {
      if (!(ral >= 1000 && ral <= 500000)) { rispondi('Che busta ti aspetta?', '', st.ral ? 'Scrivi il lordo di tutto l\'anno, per esempio 24000.' : 'Scrivi la RAL che ti hanno proposto e ti dico quanto ti arriva.'); esito.replaceChildren(); return; }
      o = anno({ ral, mensilita: st.mensilita, apprendista: st.apprendista });
    } else {
      if (!(extra >= 0 && extra < 20000 && orario >= 10 && orario <= 100)) { rispondi('Controlla i numeri', '', 'L\'orario va da 10 a 100, l\'extra non può essere negativo.'); esito.replaceChildren(); return; }
      if (st.ccnl === A_MANO && !p.tabelle[0].livelli.mio) { rispondi('Che busta ti aspetta?', '', 'Scrivi il minimo del tuo livello, preso dalla tabella del contratto.'); esito.replaceChildren(); return; }
      r = daLivello({ ...st, extra, orario, quando }); o = r.oggi;
    }
    const lordo = `Il lordo è ${euro(o.lordoMese)} per ${o.mensilita.toLocaleString('it-IT')} mensilità, cioè una RAL di ${tondo(o.ral)}.${r ? r.scatti ? ` Dentro ${r.scatti === 1 ? 'c\'è uno scatto' : `ci sono ${r.scatti} scatti`} di anzianità.` : r.sa ? ' Ancora nessuno scatto di anzianità.' : st.anni >= p.scatti.ogniAnni ? ' Gli scatti non ci sono: di questo contratto non so quanto valgono.' : '' : ''}`;
    rispondi('In un mese normale, circa', tondo(o.mese), `Netti. Sono ${tondo(o.ral)} lordi all'anno.`);
    esito.replaceChildren(...chiudi([
      r && vecchia(p, quando) && el('p', { role: 'alert' }, `Dal ${data(p.incerto)} i minimi di questo contratto potrebbero essere saliti: la mia tabella è di prima.`),
      ...(r ? [r.casi.length > 0 && cambia(r), crescita({ ...st, extra, orario, quando })] : []),
      ...(r && p.ordine.length > 1 ? [scala()] : []),
      el('button', { className: 'vai', onclick: () => posiziona({ ral: o.ral / (r ? orario / 100 : 1), nota: r && orario < 100 ? 'Riportato a tempo pieno dal simulatore.' : 'Preso dal simulatore.' }) }, el('span', {}, 'E gli altri quanto prendono?', el('small', {}, 'Confrontati con chi ha la tua età.'))),
      el('button', { className: 'vai', onclick: () => piva({ ral: o.ral, apprendista: st.apprendista, nota: 'Preso dal simulatore.' }) }, el('span', {}, 'E con la partita IVA?', el('small', {}, 'Quanto dovresti fatturare per stare uguale.'))),
      blocco('Il tuo anno, busta per busta', calendario(o), o.mensilita > 12 && el('p', { className: 'tenue' }, `${o.mensilita > 13 ? 'Le mensilità in più sono più leggere' : 'La tredicesima è più leggera'} di un mese normale: gli sconti sulle tasse li hai già usati negli altri dodici mesi.${o.mensilita > 13 && !(r && ['H011', 'I192', 'H442'].includes(st.ccnl)) ? ' Il mese della quattordicesima cambia da contratto a contratto.' : ''}`)),
      blocco('Il lordo', el('p', {}, lordo)),
      blocco('È una stima', el('p', {}, 'Mancano le tasse di Regione e Comune: al primo anno di lavoro di solito non ci sono, poi tolgono ancora qualcosa ogni mese. Non conto altri redditi, familiari a carico, straordinari o fondi.'),
        el('p', {}, `Vale per un anno intero di lavoro, con le regole fiscali ${ANNO_REGOLE}.${r ? st.ccnl === A_MANO ? ' I minimi li hai scritti tu.' : ` Minimi in vigore dal ${data(r.dal)}, ${p.avviso}.` : ''}`)),
    ], esito));
  }

  // La scala del contratto: il minimo di ogni livello, dal più alto. Da zero, così le lunghezze si confrontano.
  function scala() {
    const t = tabella(st.ccnl, quando), max = Math.max(...Object.values(t.livelli)), ordine = [...p.ordine].sort((a, b) => t.livelli[b] - t.livelli[a]), n = ordine.length - ordine.indexOf(st.livello);
    return blocco('A che gradino sei', el('p', {}, `Sei al gradino ${n} di ${p.ordine.length}, partendo dal basso. Minimo lordo al mese di ogni livello, senza scatti né extra.`),
      el('div', { className: 'gradini-paga' }, ordine.map(l => el('div', { className: l === st.livello ? 'tu' : '' }, el('span', {}, p.etichetta(l), l === st.livello && el('small', {}, 'sei qui')), el('b', {}, tondo(t.livelli[l])), peso(t.livelli[l] / max)))));
  }

  function crescita(dati) {
    const punti = futuro(dati), primo = punti[0].valore;
    if (punti.length < 2) return null;
    const nome = x => `${MESI[+x.data.split('-')[1] - 1]} ${x.data.split('-')[0]}`;
    return blocco('Se resti a questo livello', el('p', { className: 'tenue' }, 'Il netto di un mese normale nei prossimi 10 anni. Scorri il dito sulla linea.'),
      gradini(punti, 120, (x, i) => [tondo(x.valore), i ? ` da ${nome(x)}: +${perc((x.valore / primo - 1) * 100)} su oggi, per ${x.motivi.join(' e ')}.` : ' oggi.']),
      el('p', { className: 'tenue' }, 'La scala parte dal netto di oggi, non da zero. Conto solo aumenti già firmati e scatti: i prossimi rinnovi e le tasse future non si possono sapere. Gli scatti possono arrivare un po\' prima, perché conto gli anni compiuti.'),
      riga('Vedi i numeri', null, el('ol', { className: 'tappe' }, punti.map((x, i) => el('li', {}, el('span', {}, i ? nome(x) : 'Oggi', x.motivi.length > 0 && el('small', {}, x.motivi.join(' e '))), el('b', {}, tondo(x.valore)))))));
  }

  function calendario(o) {
    const max = o.mese + o.extra;
    return el('ol', { className: 'anno' }, MESI.map((m, i) => {
      const nome = o.mensilita > 13 && i === (st.modo === 'ral' ? 7 : p.mese14) - 1 ? (st.modo === 'ral' ? 'quattordicesima' : p.nome14) : o.mensilita > 12 && i === 11 ? 'tredicesima' : '';
      const x = nome ? o.extra * (i === 11 ? 1 : o.mensilita - 13) : 0;
      return el('li', {}, el('span', {}, m[0].toUpperCase() + m.slice(1)), el('span', { className: 'stecca', ariaHidden: 'true' }, el('i', { style: `width:${o.mese / max * 100}%` }), x > 0 && el('i', { style: `width:${x / max * 100}%` })), el('b', {}, tondo(o.mese + x)), nome && el('small', {}, nome === 'premio annuo' ? 'con il premio annuo' : `con la ${nome}`));
    }));
  }

  function cambia(r) {
    const testo = c => c.id === 'scatto' ? ['Prossimo scatto di anzianità', `${c.fra === 1 ? 'Entro un anno' : `Fra ${c.fra} anni o meno`}. È il numero ${c.numero} su ${p.scatti.massimo}: ne arriva uno ogni ${p.scatti.ogniAnni} anni. ${p.scatti.dove}`]
      : c.id === 'livello' ? [`Se passi a: ${p.etichetta(c.livello)}`, 'Non arriva da solo: dipende dalle mansioni che fai. Se hai un superminimo assorbibile, l\'aumento può mangiarselo.']
      : [`Aumento del contratto dal ${data(c.dal)}`, `È già firmato e vale per tutti. Il netto è calcolato con le tasse ${ANNO_REGOLE}: quelle nuove potrebbero cambiarlo.`];
    return blocco('Cosa la fa salire', el('p', { className: 'tenue' }, 'Netto in più al mese, rispetto a oggi.'),
      el('div', { className: 'righe' }, r.casi.map(c => riga(testo(c)[0], el('b', { className: 'piu' }, [piu(c.mese - r.oggi.mese), el('small', {}, `${c.mese >= r.oggi.mese ? '+' : '−'}${perc(Math.abs(c.mese / r.oggi.mese - 1) * 100)}`)]), el('p', {}, testo(c)[1]), c.ral > r.oggi.ral && el('p', {}, `Di ogni 100 € lordi in più, contando tutto l'anno, te ne restano circa ${Math.round((c.netto - r.oggi.netto) / (c.ral - r.oggi.ral) * 100)}.`), el('p', {}, `Lordo al mese ${euro(c.lordoMese)}, RAL ${tondo(c.ral)}, netto circa ${tondo(c.mese)}.`)))));
  }

  disegnaModulo(); conta();
  return [campoBlu(barra(), risposta), foglio('affianca', modulo, esito, piede())];
}
