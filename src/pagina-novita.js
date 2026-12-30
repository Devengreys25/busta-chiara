// «Cosa cambia nel 2027»: la pizza con tre fette su dieci senza tasse, tre domande per sapere se spetta, e il resto delle novità.
import { spettaUnder30, valoreUnder30 } from './novita.js';
import { blocco, el, riga } from './pezzi.js';
import { n } from './pizzeria.js';
import { fra, num, strumento, tondo } from './strumento.js';

const DOMANDA = 'Buongiorno, questo è il mio primo contratto a tempo indeterminato e quando l\'ho firmato avevo meno di 30 anni. Nel 2027 potrebbe spettarmi la tassazione sul 70% del reddito prevista dalla legge di bilancio 2027, comma 174. La applicate voi in busta? Vi serve una mia dichiarazione?';
const PRIMA_DI_FIRMARE = DOMANDA.replace('questo è il mio', 'questo sarebbe il mio').replace('quando l\'ho firmato avevo meno', 'ho meno').replace('La applicate voi', 'La applichereste voi').replace('Vi serve', 'Vi servirebbe');
const st = { quando: 'mai', eta: 'si', tipo: 'fisso', ral: '' };
const p = (...x) => el('p', {}, ...x);
const NO = { prima: 'Vale solo se il primo contratto fisso è del 2026 o del 2027. Se ne avevi già uno prima, anche con un\'altra azienda, sei fuori.', eta: 'Conta l\'età del giorno in cui hai firmato: serviva averne meno di 30.' };
const DUBBIO = { apprendista: 'L\'apprendistato per la legge è già un contratto fisso, quindi in teoria sì. Ma nessuno l\'ha ancora scritto chiaro.', trasformato: 'La legge parla di chi è «assunto», non di chi passa da un contratto a termine a uno fisso. Manca un chiarimento.' };

// Dieci fette: tre si staccano e restano bianche, perché su quelle l'IRPEF non si paga.
function pizza(acceso) {
  const g = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 - 90) * Math.PI / 180, b = a + 36 * Math.PI / 180, m = (a + b) / 2, su = acceso && i < 3, d = su ? 13 : 1.5, q = r => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)} A${r} ${r} 0 0 1 ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}`;
    return n('g', { transform: `translate(${(d * Math.cos(m)).toFixed(1)} ${(d * Math.sin(m)).toFixed(1)})` }, n('path', { d: `M0 0 L${q(86)} Z`, fill: '#e2a257' }), n('path', { d: `M0 0 L${q(74)} Z`, fill: su ? '#fff3d6' : '#d9412a' }),
      n('circle', { cx: (50 * Math.cos(m)).toFixed(1), cy: (50 * Math.sin(m)).toFixed(1), r: 8, fill: su ? '#7fae4b' : '#fff6e3' }));
  });
  return n('svg', { viewBox: '-104 -104 208 208', role: 'img', 'aria-label': acceso ? 'Dieci fette: tre sono senza IRPEF, sette tassate come sempre' : 'Dieci fette, tutte tassate come sempre', style: 'width:min(230px,62vw);display:block;margin:auto' }, g);
}

export function paginaNovita({ barra, piede, copia, crea, s, dato }) {
  if (dato?.ral) st.ral = String(Math.round(dato.ral));
  if (s?.qualifica === 'apprendista') st.tipo = 'apprendista';
  return strumento(barra, piede, st, c => [
    el('h2', {}, 'Lo sconto under 30: ti spetta?'),
    c.scelta('Il tuo primo contratto fisso, quando?', 'quando', [['mai', 'Non l\'ho ancora avuto'], ['ora', 'Nel 2026 o nel 2027'], ['prima', 'Prima del 2026']], 'Il primo della vita, con qualunque azienda.', true),
    st.quando !== 'prima' && c.scelta(st.quando === 'mai' ? 'Quando lo firmerai, nel 2027' : 'Quando l\'hai firmato', 'eta', [['si', 'avevo meno di 30 anni'], ['no', 'avevo 30 anni o più']].map(([v, t]) => [v, st.quando === 'mai' ? t.replace('avevo', 'avrò') : t])),
    st.quando !== 'prima' && c.scelta('Che contratto è?', 'tipo', [['fisso', 'Fisso da subito'], ['apprendista', 'Apprendistato'], ['trasformato', 'Era a termine, poi è diventato fisso']]),
    c.paga()], () => {
    const { esito, perche } = spettaUnder30(st), ral = num(st.ral), v = fra(ral, 5000, 300000) ? valoreUnder30({ ral, mensilita: dato?.mensilita || 13 }) : null, si = esito !== 'no';
    const vale = v && !v.incerto ? ` Con ${tondo(ral)} lordi l'anno sono circa ${tondo(v.mese)} in più al mese.` : '';
    const testa = { no: ['Questo sconto non ti spetta', '', NO[perche]], dubbio: ['Non è ancora chiaro', '', DUBBIO[perche]], si: [v && !v.incerto ? 'Nel 2027 potresti tenerti circa' : 'Sembra spettarti', v && !v.incerto ? tondo(v.anno) : '', v && !v.incerto ? `In più, in un anno intero: ${tondo(v.mese)} al mese. Se inizi dopo gennaio, meno.` : 'Scrivi quanto prendi e ti dico quanto vale.'] };
    testa.futuro = [v && !v.incerto ? 'Se firmi, ogni mese circa' : 'Se firmi un contratto fisso, sì', v && !v.incerto ? tondo(v.mese) : '', v && !v.incerto ? 'In più, per i mesi del 2027.' : 'Scrivi quanto prendi e ti dico quanto vale.'];
    const [prima, grande, frase] = testa[esito], domanda = st.quando === 'mai' ? PRIMA_DI_FIRMARE : DOMANDA;
    return { prima, grande, frase, esito: [
      blocco('Come funziona', pizza(si), p(si ? 'Su 10 fette di paga, 3 non pagano l\'IRPEF. Le altre 7 pagano come sempre.' : 'Per te le fette restano tutte tassate come prima.'), si && p(`Vale solo nel 2027, nel privato, sui primi 40.000 € dell'anno.${esito === 'dubbio' && vale ? ` Se ti spetta:${vale.toLowerCase()}` : ''}`),
        v?.incerto && si && p('Con una paga così bassa di IRPEF ne paghi già poca, e lo sconto potrebbe farti perdere un altro bonus. La legge non lo chiarisce: chiedi a un CAF.')),
      si && blocco('Cosa chiedere all\'azienda', p('Da sola non può sapere se è il tuo primo contratto fisso.'), el('div', { className: 'nota pronta' }, el('blockquote', {}, domanda), el('button', { onclick: e => copia(domanda, e.currentTarget) }, 'Copia la domanda'))),
      esito === 'futuro' && el('button', { className: 'vai', onclick: crea }, el('span', {}, 'Crea la pizza', el('small', {}, 'Prova lo sconto sull\'offerta che hai ricevuto.'))),
      si && blocco('Prima di contarci', el('div', { className: 'righe' }, riga('Compi 30 anni, o cambi lavoro', null, p('Non lo perdi: conta l\'età alla firma. Se passi a un altro contratto fisso ti segue.')), riga('Il 30% sparisce davvero?', null, p('Solo per l\'IRPEF. Quando si guarda se hai diritto a sconti e bonus, conta la paga intera.')), riga('Come arriva', null, p('Le istruzioni non ci sono ancora. Può arrivare in busta, oppure tutto insieme con il conguaglio o il 730.')))),
      blocco('Il resto del 2027', el('div', { className: 'righe' },
        riga('Se ti aumentano per il contratto', el('b', {}, '5%'), p('Gli aumenti dei contratti nazionali firmati fra il 2024 e il 2027 pagano solo il 5% di tasse. Serve un reddito da lavoro 2026 fino a 33.000 €. È automatico.')),
        riga('Notte, festivi e turni', el('b', {}, '15%'), p('Le maggiorazioni restano tassate al 15%, fino a 1.500 € l\'anno, se nel 2026 hai preso fino a 40.000 €.')),
        riga('Premi di risultato', el('b', {}, '1%'), p('Fino a 5.000 €, con un reddito fino a 80.000 €. È come nel 2026.')),
        riga('Buoni e regali dall\'azienda', el('b', {}, '1.000 €'), p('È il tetto senza tasse. Sale a 2.000 € se hai figli a carico o meno di 31 anni.')),
        riga('Se guadagni più di 50.000 €', el('b', {}, '33%'), p('L\'aliquota del 33% arriva fino a 55.000 €, invece di 50.000. Vale solo per il 2027.')),
        riga('Partita IVA forfettaria', el('b', {}, '100.000 €'), p('Il limite sale da 85.000 €, ma sopra 85.000 si mette l\'IVA in fattura.')),
        riga('Cosa resta uguale', null, p('Lo sconto per chi lavora, i bonus fino a 40.000 € di reddito e i contributi del 9,19%.')))),
      el('p', { className: 'tenue' }, 'Legge approvata il 29 dicembre 2026, in vigore dal 1° gennaio 2027. Gli importi INPS del 2027 escono di solito a fine gennaio: fino ad allora uso quelli del 2026.')] };
  }, dato).pagina;
}
