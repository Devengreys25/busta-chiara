import { ARCHIVIO_CNEL, CONTRATTI, conPaghe } from './contratti.js';
import { chiudi } from './facile.js';
import { LIVELLI, PASSAGGIO } from './livelli.js';
import { blocco, campoBlu, el, foglio, peso, riga } from './pezzi.js';
import { parla } from './pizzeria.js';
import { tabella } from './simula.js';
import { oggi, tondo } from './strumento.js';

const st = { ccnl: 'H011', livello: '4' };
const DOMANDA = 'Buongiorno, vorrei capire meglio il mio inquadramento. Potete indicarmi quali mansioni corrispondono al mio livello e cosa serve per passare a quello successivo? Grazie.';
export function paginaLivelli({ barra, piede, s, indietro, copia }) {
  const letto = CONTRATTI[s?.ccnl]?.paghe && s.livello;
  if (CONTRATTI[s?.ccnl]?.paghe) { st.ccnl = s.ccnl; st.livello = s.livello || CONTRATTI[s.ccnl].paghe.solito; }
  const h = el('h1', {}), lui = parla(''), scelte = el('div', { className: 'blocco' }), esito = el('div', { className: 'esito' });
  const scegli = (nome, lista, k) => el('label', { className: 'campo' }, nome, el('select', { onchange: e => { st[k] = e.target.value; if (k === 'ccnl') st.livello = CONTRATTI[st.ccnl].paghe.solito; disegna(); } }, lista.map(([v, t]) => el('option', { value: v, selected: v === st[k] }, t))));
  function disegna() {
    const p = CONTRATTI[st.ccnl].paghe, quando = letto && s.mese && s.anno ? `${s.anno}-${String(s.mese).padStart(2, '0')}-01` : oggi(), t = tabella(st.ccnl, quando) || p.tabelle[0], chi = LIVELLI[st.ccnl] || {}, mio = t.livelli[st.livello], max = Math.max(...Object.values(t.livelli));
    if (!letto) scelte.replaceChildren(scegli('Contratto', conPaghe.map(([k, c]) => [k, c.nome]), 'ccnl'), scegli('Livello', p.ordine.map(l => [l, p.etichetta(l)]), 'livello'));
    h.replaceChildren(el('span', { className: 'prima' }, letto ? 'Il tuo gradino' : 'Che gradino è'), p.etichetta(st.livello));
    lui.di(chi[st.livello]?.[0] ? `Chi sta qui: ${chi[st.livello][0][0].toLowerCase()}${chi[st.livello][0].slice(1)}` : 'La descrizione di questo livello è nel contratto. Qui ti mostro la scala e le paghe.');
    const ordine = [...p.ordine].sort((a, b) => t.livelli[b] - t.livelli[a]);
    esito.replaceChildren(...chiudi([
      el('section', { className: 'blocco verdetto' }, el('h2', {}, 'La scala del contratto'), el('p', { className: 'tenue' }, `Dal più alto al più basso, con la paga minima lorda di un mese.${LIVELLI[st.ccnl] ? ' Tocca un gradino.' : ''}`),
        el('div', { className: 'righe scala' }, ordine.map(l => { const d = t.livelli[l] - mio, [cosa, es] = chi[l] || ['La descrizione non l\'ho ancora: la trovi nel contratto, alla voce «classificazione del personale».', ''];
          const x = riga([p.etichetta(l), l === st.livello && el('em', {}, letto ? 'sei qui' : 'scelto'), peso(t.livelli[l] / max)], el('b', {}, tondo(t.livelli[l])), el('p', {}, cosa), es && el('p', {}, el('b', {}, 'Per esempio: '), `${es}.`), l !== st.livello && Math.abs(d) >= 1 && el('p', { className: 'tenue' }, `${tondo(Math.abs(d))} lordi al mese in ${d > 0 ? 'più' : 'meno'} ${letto ? 'del tuo' : 'di quello scelto'}.`)); if (l === st.livello) x.classList.add('mio'); return x; }))),
      blocco('Livello e qualifica: che differenza c\'è?', el('p', {}, el('b', {}, 'La qualifica '), 'dice che tipo di lavoratore sei per la legge: operaio, impiegato, quadro o dirigente. Cambia alcune regole, per esempio chi ti paga la malattia.'), el('p', {}, el('b', {}, 'Il livello '), 'dice quanto è complesso il tuo lavoro in quel contratto, e decide la paga minima. In molti contratti un operaio e un impiegato possono stare sullo stesso gradino, con lo stesso minimo.')),
      blocco('Come si sale?', el('p', {}, 'Non basta il tempo, salvo pochi passaggi automatici scritti nel contratto. Conta quello che fai ogni giorno: più autonomia, più responsabilità, persone da coordinare. Con gli anni arrivano invece gli scatti, che sono un\'altra cosa.')),
      blocco('Faccio già un lavoro più alto. E adesso?', el('p', {}, 'La paga più alta ti spetta da subito, per tutto il tempo in cui fai quel lavoro. Poi il livello diventa tuo per sempre, dopo il periodo scritto nel contratto. Se non lo scrive, dopo sei mesi di fila. Fa eccezione chi sostituisce un collega che tornerà.'), PASSAGGIO[st.ccnl] && el('p', {}, el('b', {}, PASSAGGIO[st.ccnl])), el('p', { className: 'tenue' }, 'Regola: articolo 2103 del Codice civile. Segnati cosa fai e da quando: è la cosa che serve di più.')),
      blocco('Chiedere all\'ufficio del personale', el('blockquote', {}, DOMANDA), el('button', { onclick: e => copia(DOMANDA, e.currentTarget) }, 'Copia la domanda')),
      blocco('Da dove vengono le descrizioni', el('p', {}, `Sono riassunti scritti da noi, con pochi esempi.${st.ccnl === 'H008' ? ' Per i supermercati uso quelle del contratto Commercio, che ha la stessa scala.' : ''} L'elenco completo è nel contratto, alla voce «classificazione del personale»: si legge gratis nell'`, el('a', { href: ARCHIVIO_CNEL, target: '_blank', rel: 'noopener noreferrer' }, 'archivio del CNEL'), '.')),
    ], esito));
  }
  disegna();
  return [campoBlu(barra(), el('div', { className: 'intro' }, h, lui.nodo, indietro && el('div', { className: 'azioni' }, el('button', { onclick: indietro }, 'Torna alla busta')))), foglio('stretto', !letto && scelte, esito, piede())];
}
