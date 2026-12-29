// Cos'è il superminimo: due torte a strati, oggi e dopo l'aumento, e un interruttore fra assorbibile e no.
import { euro } from './controlli.js';
import { chiudi } from './facile.js';
import { blocco, campoBlu, el, foglio } from './pezzi.js';
import { parla } from './pizzeria.js';
import { dataLunga, tondo } from './strumento.js';
import { dallaBusta, dopoAumento } from './superminimo.js';

const DOMANDA = 'Buongiorno, sul mio cedolino vedo un superminimo. Potete dirmi se è assorbibile dai futuri aumenti del contratto, e dove è scritto? Grazie.';
const st = { assorbibile: true, aumento: 40 };
export function paginaSuperminimo({ barra, piede, s, copia }) {
  const b = dallaBusta(s), mio = b?.superminimo > 0, minimo = b?.minimo || 1600, superminimo = mio ? b.superminimo : 150;
  st.assorbibile = b?.tipo ?? true; st.aumento = Math.round(b?.poi?.aumento || 40);
  const quadro = el('div', { className: 'strati' }), esito = el('p', { className: 'verdetto-grande', ariaLive: 'polite' }), sotto = el('p', {}), quanto = el('b', {});
  const tipi = [[true, 'Assorbibile'], [false, 'Non assorbibile']].map(([v, t]) => { const x = el('button', { type: 'button', onclick: () => { st.assorbibile = v; conta(); } }, t); x.dataset.v = v; return x; });
  const torta = (nome, m, x, scala, classe) => el('div', { className: classe }, el('strong', {}, euro(m + x)), el('div', { className: 'torta' }, x > 0 && el('i', { className: 'sopra', style: `height:${Math.max(18, x * scala)}px` }, el('span', {}, tondo(x))), el('i', { className: 'base', style: `height:${86 + (m - minimo) * scala}px` }, el('span', {}, tondo(m)))), el('small', {}, nome));
  function conta() {
    const r = dopoAumento({ minimo, superminimo, aumento: st.aumento, assorbibile: st.assorbibile }), scala = 120 / (superminimo + Math.max(st.aumento, 1));
    for (const x of tipi) x.ariaPressed = String(x.dataset.v === String(st.assorbibile));
    quadro.replaceChildren(torta('Oggi', minimo, superminimo, scala, ''), el('div', { className: 'freccia', ariaHidden: 'true' }), torta('Dopo l\'aumento', r.minimo, r.superminimo, scala, 'dopo'));
    quanto.textContent = `${st.aumento} €`;
    esito.textContent = r.piu < 0.5 ? 'La paga resta uguale' : `La paga sale di ${tondo(r.piu)}`;
    sotto.textContent = !st.assorbibile ? 'L\'aumento si somma: il superminimo non si tocca.' : r.piu < 0.5 ? `Il minimo sale di ${tondo(st.aumento)}, il superminimo scende di ${tondo(r.mangiato)}.` : `L'aumento si mangia tutto il superminimo, e solo quello che avanza arriva a te.`;
  }
  conta();
  const cursore = el('input', { type: 'range', min: 10, max: 300, step: 5, value: st.aumento, ariaLabel: 'Di quanto sale il minimo', oninput: e => { st.aumento = +e.target.value; e.target.style.setProperty('--fatto', `${(st.aumento - 10) / 2.9}%`); conta(); } }); cursore.style.setProperty('--fatto', `${(st.aumento - 10) / 2.9}%`);
  return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, 'Cos\'è il superminimo?'), parla('È quello che l\'azienda ti dà in più del minimo del contratto. ', mio ? el('b', {}, `Sulla tua busta sono ${euro(b.superminimo)} al mese${b.tipo === true ? ', e c\'è scritto che è assorbibile' : b.tipo === false ? ', e c\'è scritto che non è assorbibile' : ''}.`) : s ? 'Sulla tua busta non lo vedo scritto: qui sotto c\'è un esempio.' : 'Qui sotto c\'è un esempio.').nodo)),
    foglio('stretto',
      blocco('E se il contratto aumenta?', el('div', { className: 'scelte' }, tipi), el('div', { className: 'sala tavolo' }, el('div', { className: 'piano-torte' }, quadro, el('p', { className: 'leggenda-torte' }, el('span', { className: 'v' }, 'superminimo'), el('span', { className: 'c' }, 'minimo, disegnato più corto')))), esito, sotto,
        el('label', { className: 'campo' }, el('span', {}, 'Il minimo sale di ', quanto), cursore, b?.poi && el('small', {}, `Il prossimo aumento del tuo livello, dal ${dataLunga(b.poi.dal)}, è di ${euro(b.poi.aumento)}.`))),
      el('div', { className: 'esito' }, chiudi([
        blocco('Cosa vuol dire «assorbibile»', el('p', {}, 'Che i futuri aumenti del contratto si prendono da lì. Il minimo sale, il superminimo scende della stessa cifra e il totale non cambia. Non ti tolgono soldi, ma per un po\' gli aumenti non li senti.'), el('p', {}, '«Non assorbibile» vuol dire che resta com\'è, e gli aumenti si sommano.')),
        blocco('Come capisco qual è il mio?', el('p', {}, 'Guarda la lettera di assunzione, o quella con cui te l\'hanno dato. Sulla busta può comparire come «Superm. assor.».'), el('p', {}, 'Se non c\'è scritto niente, di regola è assorbibile. Per questo conviene chiederlo per iscritto.'), el('div', { className: 'nota pronta' }, el('blockquote', {}, DOMANDA), el('button', { onclick: e => copia(DOMANDA, e.currentTarget) }, 'Copia la domanda'))),
        blocco('Quando non può essere assorbito', el('p', {}, 'Quando l\'accordo dice che non è assorbibile. Quando lo esclude il contratto collettivo. In alcuni casi, quando l\'azienda per anni ha sempre sommato gli aumenti: qui però decidono i giudici, caso per caso.'), el('p', {}, 'Se pensi sia il tuo caso, porta lettere e buste degli anni passati a un sindacato o a un consulente.')),
        blocco('Stai per firmare?', el('p', {}, 'Due proposte con la stessa RAL possono essere diverse: una con un livello più alto, l\'altra con un livello basso e il superminimo. Quella con il livello più alto ha il minimo più alto, che nessun aumento può mangiarsi.'), el('p', {}, 'Se ti offrono un superminimo, chiedi di scrivere «non assorbibile».')),
      ])), piede())];
}
