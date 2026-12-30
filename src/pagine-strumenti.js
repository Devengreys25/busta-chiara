import { ARCHIVIO_CNEL, A_MANO, CONTRATTI, conPaghe } from './contratti.js';
import { euro } from './controlli.js';
import { REGOLE } from './regole.js';
import { blocco, el, perc, peso, riga } from './pezzi.js';
import { dataLunga, fra, num, oggi, strumento, tondo } from './strumento.js';
import { NASPI, conguaglio, dueTfr, finePreavviso, giorniPreavviso, mesiMaturati, minimo, naspi, offerta, oraExtra, prossimo, sommaScritto, uscita } from './strumenti.js';
import { ANNO_REGOLE, anno } from './simula.js';
import { MESI } from './voci.js';

const p = (...x) => el('p', {}, x), tenue = (...x) => el('p', { className: 'tenue' }, x);
const barre = righe => { const max = Math.max(...righe.map(r => r[1]), 1); return el('div', { className: 'gradini-paga' }, righe.map(([n, v, c = '', nota, testo]) => el('div', { className: c }, el('span', {}, n, nota && el('small', {}, nota)), el('b', {}, testo || tondo(v)), peso(v / max)))); };
const conto = righe => el('ol', { className: 'tappe' }, righe.filter(Boolean).map(([n, v, nota]) => el('li', {}, el('span', {}, n, nota && el('small', {}, nota)), el('b', {}, v))));
const PAGHE = conPaghe, PAGHE_E_MIO = [...PAGHE.map(([k, q]) => [k, `${q.nome}, ${k}`]), [A_MANO, CONTRATTI[A_MANO].nome]], MENSILITA = [[12, '12'], [13, '13, con la tredicesima'], [13.5, '13 e mezza'], [14, '14, anche con la quattordicesima']];
const anniScelta = Array.from({ length: 36 }, (_, i) => [i, i ? String(i) : 'Meno di uno']);
const manca = (titolo, frase) => ({ prima: titolo, frase });

// La tabella scritta a mano: vale per ogni contratto che non abbiamo.
export function tabellaMia(aggiorna) {
  const m = CONTRATTI[A_MANO].paghe, scrivi = n => (n ? String(n).replace('.', ',') : '');
  const campo = (nome, valore, metti, aiuto, esempio) => el('label', { className: 'campo' }, nome, el('input', { type: 'text', inputMode: 'decimal', value: scrivi(valore), placeholder: esempio || '', oninput: e => { const n = num(e.target.value); if (n >= 0 && n < 20000) metti(n); aggiorna(); } }), aiuto && el('small', {}, aiuto));
  return el('div', { className: 'nota' }, p('Apri il tuo contratto e cerca «tabelle retributive». Si trova gratis nell\'', el('a', { href: ARCHIVIO_CNEL, target: '_blank', rel: 'noopener noreferrer' }, 'archivio del CNEL'), ', con il codice scritto sul cedolino.'),
    campo('Minimo del mio livello, al mese', m.tabelle[0].livelli.mio, n => { m.tabelle[0].livelli.mio = n; }, 'Lordo, a tempo pieno: paga base più contingenza, se è a parte.', 'Per esempio 1650'),
    campo('Uno scatto vale, al mese', m.scatti.importo.mio, n => { m.scatti.importo.mio = n; }, 'Lascia vuoto se non lo trovi.', 'Per esempio 20'),
    el('div', { className: 'coppia' }, campo('Uno ogni quanti anni', m.scatti.ogniAnni, n => { m.scatti.ogniAnni = Math.max(1, Math.round(n)); }), campo('Quanti al massimo', m.scatti.massimo, n => { m.scatti.massimo = Math.round(n); }, null, 'Per esempio 5')),
    el('div', { className: 'coppia' }, campo('Mensilità', m.mensilita, n => { if (fra(n, 12, 16)) m.mensilita = n; }), campo('Divisore orario', m.divisore, n => { if (fra(n, 100, 200)) m.divisore = n; })),
    el('small', {}, 'Il divisore dice quante ore fanno un mese. 173 è il più comune a 40 ore. Questi numeri restano sul telefono e spariscono quando chiudi.'));
}

// Senza tabella per quel mese o quel contratto: il minimo lo dice la busta, e la domanda da fare è se è quello giusto.
function dallaBusta(mio, fissa, x, copia) {
  const [anno, mese] = G.quando.split('-'), sopra = fissa - mio, poi = prossimo(G.ccnl, G.livello, G.quando), noto = G.ccnl !== A_MANO;
  const domanda = `Buongiorno, sul cedolino di ${MESI[mese - 1]} ${anno} il mio minimo, cioè paga base e contingenza, è ${euro(mio)} lordi al mese. Mi confermate che è quello previsto dal contratto${noto ? ` per il ${x.etichetta(G.livello).replace(/^L/, 'l')}` : ''} in quel mese?`;
  return { prima: 'Il minimo scritto sulla tua busta è', grande: euro(mio), frase: !fra(fissa, 100, 20000) ? 'È la somma di paga base e contingenza.' : sopra > 1 ? `Tu prendi ${euro(sopra)} in più al mese, fra superminimo e altre voci fisse.` : 'È quasi tutta la tua paga fissa: non vedo un superminimo.', esito: [
    el('div', { className: 'nota pronta' }, p(`${noto ? 'Di quel mese' : 'Di questo contratto'} non ho la tabella, quindi non ti dico se è quello giusto. Puoi chiederlo così:`), el('blockquote', {}, domanda), el('button', { onclick: e => copia(domanda, e.currentTarget) }, 'Copia la domanda')),
    poi && poi.minimo > mio && blocco('Il prossimo aumento', p('Dal ', el('b', {}, dataLunga(poi.dal)), ' il minimo del tuo livello è ', el('b', {}, euro(poi.minimo)), `: ${euro(poi.minimo - mio)} in più. Da quel mese controlla che sulla busta salga anche il tuo.`), sopra > 1 && tenue('Se hai un superminimo «assorbibile», l\'aumento può essere scalato da lì: il totale allora non cambia.')),
    blocco('Se vuoi controllare da solo', p('Il contratto si legge gratis nell\'', el('a', { href: ARCHIVIO_CNEL, target: '_blank', rel: 'noopener noreferrer' }, 'archivio del CNEL'), '. Cerca «tabelle retributive» e il tuo livello.'))] };
}

// ---- Mi pagano il giusto? ----
const G = { ccnl: 'H011', livello: '4', anni: 0, orario: '100', fissa: '', apprendista: false, quando: '', nota: '', scritto: null };
export function paginaGiusto({ barra, piede, s, copia }) {
  const paghe = CONTRATTI[s?.ccnl]?.paghe;
  Object.assign(G, { quando: s?.mese && s.anno ? `${s.anno}-${String(s.mese).padStart(2, '0')}-01` : oggi(), nota: '', scritto: null });
  if (paghe && G.ccnl !== s.ccnl) Object.assign(G, { ccnl: s.ccnl, livello: paghe.solito });
  if (paghe && s.livello) G.livello = s.livello;
  if ((s?.ccnl || s?.scritto) && !paghe) Object.assign(G, { ccnl: A_MANO, livello: 'mio' });
  if (s?.scritto) G.scritto = { n: sommaScritto(s.scritto), ccnl: G.ccnl, livello: G.livello };
  if (paghe) {
    const ora = !s.mensile && s.ore && s.voci.find(v => v.id === 'paga' && v.ore > 0 && v.base > 0 && v.base < 60), fisse = s.mensile || s.voci.filter(v => ['paga', 'contingenza', 'edr', 'superminimo', 'scatti'].includes(v.id)).reduce((t, v) => t + v.comp, 0);
    G.fissa = ora ? (ora.base * paghe.divisore).toFixed(2).replace('.', ',') : fisse > 0 ? fisse.toFixed(2).replace('.', ',') : '';
    G.nota = ora ? `La tua paga è a ore: ${ora.base.toLocaleString('it-IT', { maximumFractionDigits: 5 })} € per ${paghe.divisore} ore, che per questo contratto fanno un mese.` : fisse > 0 ? 'Presa dal cedolino: paga base, contingenza, scatti e superminimo. Controllala.' : '';
  }
  const t = strumento(barra, piede, G, c => { const x = CONTRATTI[G.ccnl].paghe; if (!x.ordine.includes(G.livello)) G.livello = x.solito; return [
    c.scelta('Contratto', 'ccnl', PAGHE_E_MIO, null, true),
    G.ccnl === A_MANO ? tabellaMia(() => t.conta()) : c.scelta('Livello', 'livello', x.ordine.map(l => [l, x.etichetta(l)])),
    c.testo('Paga fissa lorda di un mese', 'fissa', G.nota || 'Lorda, senza straordinari.', 'Per esempio 1850'),
    c.altro('Anni in azienda, orario, apprendistato.', tenue('Lavori con un\'agenzia? Scegli il contratto dell\'azienda dove lavori. Il livello è scritto in alto sul cedolino. La paga fissa somma paga base, contingenza, scatti e superminimo.'), c.scelta('Anni compiuti in questa azienda', 'anni', anniScelta), c.testo('Orario in percentuale', 'orario', '100 è tempo pieno, 50 è metà.'),
    c.spunta('Sono apprendista', 'apprendista', 'La tua paga può partire più bassa: scegli il livello con cui ti pagano adesso.'))]; }, () => {
    const fissa = num(G.fissa), orario = num(G.orario), x = CONTRATTI[G.ccnl].paghe;
    const mio = G.scritto?.ccnl === G.ccnl && G.scritto.livello === G.livello ? G.scritto.n : 0;
    const r = (G.ccnl !== A_MANO || x.tabelle[0].livelli.mio) && fra(orario, 10, 100) ? minimo({ ...G, anni: +G.anni, orario, fissa }) : null;
    if (mio && !r) return dallaBusta(mio, fissa, x, copia);
    if (!fra(fissa, 100, 20000) || !fra(orario, 10, 100)) return manca('Mi pagano il giusto?', G.fissa ? 'Controlla: la paga è quella lorda di un mese, l\'orario va da 10 a 100.' : 'Tre risposte e te lo dico.');
    if (G.ccnl === A_MANO && !x.tabelle[0].livelli.mio) return manca('Mi pagano il giusto?', 'Scrivi il minimo del tuo livello, preso dalla tabella del contratto.');
    const senza = !r?.sa && r?.n > 0;
    if (!r) return manca('Questo mese non lo so', `Non ho la tabella dei minimi in vigore il ${dataLunga(G.quando)}: la mia parte dal ${dataLunga(x.tabelle[0].dal)}.`);
    const domanda = `Buongiorno, vorrei capire come è composta la mia paga fissa. Per il ${x.etichetta(G.livello).replace(/^L/, 'l')}${orario < 100 ? `, al ${perc(orario)} di orario,` : ''} trovo ${euro(r.base)} lordi al mese di minimo${r.scatti ? ` e ${euro(r.scatti)} di scatti` : ''}, ma sul cedolino ne vedo ${euro(fissa)}. Mi aiutate a capire la differenza?`;
    const testi = { ok: r.scarto > 1 ? ['Sei sopra il minimo di', tondo(r.scarto), 'Al mese, lordi. Quello in più di solito si chiama superminimo.' + (senza ? ' Dentro ci sono anche gli scatti, che non so quanto valgono.' : '')] : ['Sei al minimo del contratto', '', senza ? 'Il minimo c\'è. Con i tuoi anni potresti avere anche degli scatti: qui non so di quanto, chiedilo.' : 'La paga fissa è quella prevista per il tuo livello.'],
      scatti: ['Controlla gli scatti', '', `Il minimo c'è, ma con ${G.anni} anni di lavoro mi aspettavo anche ${euro(r.scatti)} di scatti.`],
      sotto: ['C\'è una cosa da chiedere', '', `La paga che hai scritto è ${euro(Math.abs(r.scarto))} sotto quella che mi aspettavo. Può esserci un motivo che da qui non vedo.`] }[r.esito];
    return { prima: testi[0], grande: testi[1], frase: testi[2], esito: [
      r.esito !== 'ok' && el('div', { className: 'chiedi' }, el('h3', {}, 'La domanda è pronta'), el('blockquote', {}, domanda), el('button', { onclick: e => copia(domanda, e.currentTarget) }, 'Copia la domanda')),
      r.vecchia && el('p', { role: 'alert' }, `Dal ${dataLunga(x.incerto)} questi minimi potrebbero essere saliti: la mia tabella è di prima. Quello vero può essere più alto.`),
      blocco('I due numeri', barre([['La tua paga fissa', fissa, 'tu', '', euro(fissa)], ['Il minimo che mi aspetto', r.atteso, '', r.n ? `${r.n === 1 ? 'uno scatto compreso' : `${r.n} scatti compresi`}` : '', euro(r.atteso)]])),
      blocco('Prima di preoccuparti', el('div', { className: 'righe' },
        mio > 0 && orario === 100 && riga('Il minimo scritto sulla tua busta', el('b', {}, euro(mio)), p(Math.abs(mio - r.base) < 0.06 ? 'È lo stesso del contratto, al centesimo.' : mio < r.base ? `Nel contratto, dal ${dataLunga(r.dal)}, è ${euro(r.base)}. Può essere diviso in altre voci, oppure manca l'ultimo aumento: vale la pena chiederlo.` : `Nella mia tabella è ${euro(r.base)}. Può esserci un aumento che non conosco, o una voce in più.`)),
        riga('Il livello è quello giusto?', null, p('È il controllo che conta di più: il livello dipende da quello che fai ogni giorno, non dal nome sul biglietto da visita. Le mansioni di ogni livello sono descritte nel contratto.')),
        riga('Cosa può spiegare una differenza', null, p('Apprendistato, livello d\'ingresso, part-time, scatti che partono da una data diversa, un contratto aziendale. Per questo c\'è una domanda e non un\'accusa.')),
        riga('Cosa non controllo', null, p(`${G.ccnl === A_MANO ? 'I minimi li hai scritti tu.' : `Minimi in vigore dal ${dataLunga(r.dal)}, ${x.avviso}.`} Non controllo straordinari, premi e indennità.`)))) ] };
  });
  return t.pagina;
}

// ---- Quanto mi torna a fine anno? ----
const C = { imponibile: '', irpef: '', mesi: '', mancano: '', extra: '1', giorni: '365', bonus: 0, familiari: 0, letti: [] };
export function paginaConguaglio({ barra, piede, s, leggiFile, mesi }) {
  const metti = nuovi => {
    const tutti = [...nuovi, ...C.letti].filter(x => x.mese && x.anno && x.campi.impFisc > 0), ultimo = Math.max(...tutti.map(x => x.anno));
    C.letti = tutti.filter((x, i) => x.anno === ultimo && tutti.findIndex(y => y.mese === x.mese && y.anno === ultimo) === i).sort((a, b) => a.mese - b.mese);
    if (!C.letti.length) return false;
    const somma = f => C.letti.reduce((t, x) => t + f(x), 0), voci = (x, ids, l) => x.voci.filter(v => ids.includes(v.id)).reduce((t, v) => t + v[l], 0), scrivi = n => n.toFixed(2).replace('.', ',');
    const avute = C.letti.filter(x => voci(x, ['tredicesima', 'quattordicesima'], 'comp') > 0).length, m = CONTRATTI[C.letti.at(-1).ccnl]?.paghe?.mensilita || 13;
    // Il progressivo scritto sull'ultima busta comprende anche i mesi non aperti e le mensilità tassate a parte: se è più alto, si usa quello
    const u = C.letti.at(-1), tuttiMesi = C.letti.length === u.mese, fin = tuttiMesi && u.finora > somma(x => x.campi.impFisc) ? u.finora : somma(x => x.campi.impFisc);
    const normali = C.letti.filter(x => !voci(x, ['tredicesima', 'quattordicesima', 'premio'], 'comp')).slice(-3), media = f => normali.reduce((t, x) => t + f(x), 0) / normali.length;
    C.normale = normali.length ? { imponibile: media(x => x.campi.impFisc), irpef: media(x => voci(x, ['irpef'], 'tratt') || x.campi.irpefNetta || 0) } : null;
    // il contributo dell'1%: si paga sui mesi sopra la soglia, ma conta il totale dell'anno
    const unoPer = somma(x => voci(x, ['ivs1', 'ivs1meno'], 'tratt')), prev = somma(x => x.campi.impPrev || 0) / C.letti.length * 12; C.uno = unoPer > 0.5 && prev < (REGOLE[ultimo] || REGOLE[ANNO_REGOLE]).sogliaAggiuntivoMese * 12 * 0.95 ? unoPer : 0;
    Object.assign(C, { imponibile: scrivi(fin), irpef: scrivi(somma(x => voci(x, ['irpef', 'irpefaltre'], 'tratt') || x.campi.irpefNetta || 0)), bonus: somma(x => voci(x, ['sommaesente', 'trattint'], 'comp')), familiari: somma(x => x.campi.detrFam || 0), mesi: String(C.letti.length), mancano: String(12 - C.letti.length), extra: String(Math.max(0, m - 12 - avute)) });
    return true;
  };
  C.letti = []; if (mesi) metti(mesi); else if (s?.campi?.impFisc) metti([s]);
  const avviso = el('p', { role: 'alert', hidden: true });
  const t = strumento(barra, piede, C, c => [
    el('label', { className: 'scegli primo' }, 'Apri i PDF di quest\'anno', el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, onchange: async e => { const ok = metti(await leggiFile([...e.target.files])); avviso.hidden = ok; avviso.textContent = ok ? '' : 'In questi file non trovo mese e imponibile fiscale. Puoi scrivere i numeri qui sotto.'; t.rifai(); } })), avviso,
    el('small', { className: 'tenue' }, C.letti.length ? `Letti: ${C.letti.map(x => MESI[x.mese - 1]).join(', ')}. Più ne apri, meglio stimo.` : 'Più mesi apri, meglio stimo.'),
    c.altro(['Non ho i PDF', 'Scrivo i numeri a mano.'], c.testo('Imponibile fiscale fin qui', 'imponibile', 'La somma dei mesi che hai. Sul cedolino si chiama anche imponibile IRPEF.', 'Per esempio 18000'),
    c.testo('IRPEF tolta fin qui', 'irpef', 'Quella netta, senza le tasse di Regione e Comune.', 'Per esempio 2500'),
    el('div', { className: 'coppia' }, c.testo('Mesi compresi', 'mesi'), c.testo('Mesi che mancano', 'mancano')),
    c.scelta('Tredicesima e simili che mancano', 'extra', [[0, 'Nessuna'], [1, 'Una'], [2, 'Due']], 'Quelle dell\'anno che non sono nei mesi compresi.'),
    c.testo('Giorni di contratto nell\'anno', 'giorni', '365 se hai lavorato tutto l\'anno. Contano anche sabati, domeniche e ferie.'))], () => {
    const d = { imponibile: num(C.imponibile), irpef: num(C.irpef), mesi: num(C.mesi), mancano: num(C.mancano), extra: num(C.extra), giorni: num(C.giorni), bonus: C.letti.length ? C.bonus : 0, familiari: C.letti.length ? C.familiari : 0, regole: C.letti.at(-1)?.anno, normale: C.letti.length ? C.normale : null };
    if (!(d.imponibile > 0 && d.irpef >= 0 && d.irpef < d.imponibile && fra(d.mesi, 1, 12) && fra(d.mancano, 0, 12 - d.mesi) && fra(d.giorni, 1, 365))) return manca('Quanto mi torna a fine anno?', C.imponibile ? 'Controlla i numeri: mesi compresi e mancanti insieme non superano 12, i giorni 365.' : 'Apri le buste che hai: il conto lo faccio io.');
    const r = conguaglio(d), pari = Math.abs(r.saldo) < 20, stima = d.mancano > 0 || d.extra > 0;
    return { prima: pari ? 'Dovresti essere' : r.saldo > 0 ? 'Potresti riavere circa' : 'Potrebbero toglierti ancora circa', grande: pari ? 'Quasi in pari' : tondo(Math.abs(r.saldo)), frase: `${pari ? 'Le tasse tolte sono quasi quelle dovute.' : r.saldo > 0 ? 'Ti stanno togliendo più tasse del dovuto: di solito tornano con la busta di dicembre.' : 'Ti stanno togliendo meno tasse del dovuto: il resto di solito arriva con la busta di dicembre.'}${stima && d.mancano > 3 ? ` È una stima larga: ${d.mancano} mesi su 12 li ho immaginati.` : ''}`, esito: [
      blocco('Il conto', conto([['Reddito su cui si pagano le tasse', tondo(r.imponibile), stima ? (d.normale ? 'compresi i mesi che mancano, uguali agli ultimi mesi normali' : 'compresi i mesi che mancano, uguali alla media') : ''], ['IRPEF tolta in un anno', tondo(r.tolte)], ['IRPEF giusta per un anno', tondo(r.dovute), 'tolti gli sconti per chi lavora'], (r.bonusAvuto > 0 || r.bonusSpetta > 0) && ['Bonus che ti spettano', tondo(r.bonusSpetta), `ricevuti, stimati sull'anno: ${tondo(r.bonusAvuto)}`], ['Differenza', (r.saldo >= 0 ? '+' : '') + tondo(r.saldo)]])),
      C.letti.length > 0 && C.uno > 0 && blocco(`E altri ${euro(C.uno)} dai contributi`, p(`Nei mesi più ricchi ti hanno tolto un 1% in più per la pensione. Ma la soglia conta sull'anno intero, e a occhio non la superi: di solito questi ${euro(C.uno)} tornano a dicembre.`)),
      blocco('Perché succede', p('Ogni mese l\'azienda calcola le tasse come se tutti i mesi fossero uguali. Tredicesima, straordinari, un aumento o un lavoro iniziato a metà anno cambiano il totale. Il ricalcolo si chiama conguaglio.')),
      blocco('Attento a questi casi', el('div', { className: 'righe' },
        riga('Hai avuto due lavori quest\'anno', null, p('Se il secondo datore non sa del primo, a dicembre fa il conto solo sul suo. Il resto si sistema con il 730, e spesso c\'è da pagare. Puoi consegnare la CU del primo lavoro e chiedere un conto unico.')),
        riga('Hai spese da scaricare', null, p('Affitto, spese mediche, università, sport dei figli: non sono in questo conto. Si recuperano con il 730.')),
        riga('Cosa non conto', null, p('Tasse di Regione e Comune, altri redditi, premi tassati a parte. Se il netto di dicembre ti sorprende, chiedi il dettaglio del conguaglio.')))) ] };
  });
  return t.pagina;
}

// ---- Mi dimetto o cambio lavoro ----
const U = { caso: 'dimissioni', ccnl: '', livello: '4', anni: 1, ral: '', mensilita: 14, data: '', giorni: '', saltati: '0', ferie: '', mesi13: '', mesi14: '', tfrQui: true };
export function paginaUscita({ barra, piede, s, dato }) {
  U.data ||= oggi(); if (dato?.ral) U.ral = String(Math.round(dato.ral));
  const paghe = CONTRATTI[s?.ccnl]?.paghe;
  if (paghe) { if (U.ccnl !== s.ccnl) U.livello = paghe.solito; U.ccnl = s.ccnl; U.mensilita = paghe.mensilita; }
  if (paghe && s.livello) U.livello = s.livello;
  if (s?.ore && s.ratei?.length) U.ferie = String(Math.max(0, Math.round(s.ratei.reduce((t, r) => t + r.saldo, 0))));
  return strumento(barra, piede, U, c => { const x = CONTRATTI[U.ccnl]?.paghe, coi = x?.preavviso; return [
    c.scelta('Come finisce?', 'caso', [['dimissioni', 'Mi dimetto'], ['scadenza', 'Scade il contratto a termine'], ['licenziamento', 'Mi licenziano'], ['causa', 'Mi dimetto per giusta causa']], U.caso === 'causa' ? 'Vuol dire un motivo grave, per esempio stipendi non pagati. Fatti aiutare prima.' : null, true),
    c.paga(), c.testo('Anni in questa azienda', 'anni'),
    c.altro('Ferie rimaste, contratto, date, TFR.', c.testo('Ferie e permessi non usati, in ore', 'ferie', 'Se il cedolino li conta in giorni, moltiplica per 8.', 'Per esempio 40'), c.scelta('Contratto', 'ccnl', [['', 'Un altro, o non lo so'], ...PAGHE.map(([k, q]) => [k, `${q.nome}, ${k}`])], null, true),
    coi && c.scelta('Livello', 'livello', x.ordine.map(l => [l, x.etichetta(l)])),
    c.data(U.caso === 'dimissioni' ? 'Giorno in cui dai le dimissioni' : 'Ultimo giorno di lavoro', 'data'),
    U.caso === 'dimissioni' && !coi && c.testo('Giorni di preavviso', 'giorni', U.ccnl === 'I192' ? 'Articolo 45. Nei primi 5 anni è la metà di: un mese per D, C1 e C; un mese e mezzo per B1 e B; due mesi e mezzo per A1 e A. Parte dal 1° o dal 16 del mese.' : 'È nel contratto, alla voce «preavviso»: dipende da livello e anni.', 'Per esempio 30'),
    U.caso === 'dimissioni' && c.testo('Giorni di preavviso che non fai', 'saltati', 'Se vai via prima, l\'azienda può trattenerli dall\'ultima busta.'),
    c.scelta('Mensilità', 'mensilita', MENSILITA, null, true),
    +U.mensilita > 12 && el('div', { className: 'coppia' }, c.testo('Mesi di tredicesima', 'mesi13', 'Vuoto: li conto io.', 'Da gennaio'), +U.mensilita > 13 && c.testo('Mesi di 14ª', 'mesi14', 'Vuoto: li conto io.', 'Da luglio')),
    c.spunta('Il mio TFR è in azienda', 'tfrQui', 'Togli la spunta se va in un fondo pensione: resta lì.'))]; }, () => {
    const ral = num(U.ral), anni = num(U.anni), ferie = num(U.ferie), saltati = U.caso === 'dimissioni' ? num(U.saltati) : 0, x = CONTRATTI[U.ccnl]?.paghe;
    if (!fra(saltati, 0, 200)) return manca('Se vado via, cosa mi spetta?', 'Controlla i giorni di preavviso che non fai: da 0 a 200.');
    const gg = U.caso === 'dimissioni' ? giorniPreavviso(U.ccnl, U.livello, anni) ?? num(U.giorni) : 0, fine = fra(gg, 1, 400) && U.data ? finePreavviso(U.data, gg, !!x?.preavviso) : null;
    const ultimo = fine ? new Date(Date.parse(fine.a) - saltati * 864e5).toISOString().slice(0, 10) : U.data || oggi(), conta = mesiMaturati(ultimo, anni), m13 = U.mesi13.trim() ? num(U.mesi13) : conta.m13, m14 = U.mesi14.trim() ? num(U.mesi14) : conta.m14;
    if (!(fra(ral, 1000, 500000) && fra(anni, 0, 50) && fra(ferie, 0, 2000) && fra(m13, 0, 12) && fra(m14, 0, 12) && fra(saltati, 0, 200))) return manca('Se vado via, cosa mi spetta?', U.ral ? 'Controlla i numeri: i mesi vanno da 0 a 12, le ferie sono in ore.' : 'Dimmi quanto prendi e faccio il conto.');
    const r = uscita({ ral, mensilita: +U.mensilita, divisore: x?.divisore || 173, ferieOre: ferie, mesi13: m13, mesi14: m14, anni, tfrQui: U.tfrQui, saltati });
    const spetta = U.caso !== 'dimissioni', n = naspi(ral, anni * 52);
    return { prima: 'Oltre alla paga del mese, circa', grande: tondo(r.totale), frase: `Netti${U.tfrQui ? ', TFR compreso' : ''}.${ferie > 0 ? '' : ' Hai ferie non fatte? Aggiungile, valgono soldi.'}`, esito: [
      fine && blocco('Il tuo preavviso', p(el('b', {}, `${gg} giorni: dal ${dataLunga(fine.da)} al ${dataLunga(fine.a)}.`)), p(x?.preavviso ? 'In questo contratto parte solo dal 1° o dal 16 del mese, e si contano anche sabati e domeniche.' : 'Ho contato dal giorno dopo, sabati e domeniche compresi. Il tuo contratto può contarli in modo diverso.'), tenue('Le dimissioni valgono solo se fatte online, sul sito del Ministero del Lavoro o tramite un patronato. Una lettera non basta.')),
      blocco('Da dove vengono', conto([['Ferie e permessi non usati', tondo(r.ferie), 'lordi'], r.t13 > 0 && ['Tredicesima maturata', tondo(r.t13), `lordi, ${m13} ${m13 === 1 ? 'mese' : 'mesi'} su 12`], r.t14 > 0 && ['Quattordicesima maturata', tondo(r.t14), `lordi, ${m14} ${m14 === 1 ? 'mese' : 'mesi'} su 12`], r.preavviso > 0 && ['Preavviso non fatto', '−' + tondo(r.preavviso), 'lordi'], ['Tutto questo, tolte tasse e contributi', tondo(r.netto)], U.tfrQui && ['TFR', tondo(r.tfr), 'netto, senza rivalutazione']]), tenue('Il TFR suppone che la paga sia stata sempre questa. Se prima prendevi meno, è un po\' più basso.')),
      blocco(spetta ? 'La disoccupazione' : 'Se ti dimetti, niente disoccupazione', spetta ? (n.mesi ? [p(`Si chiama NASpI. Potrebbe essere circa ${tondo(n.importo)} lordi al mese, per ${n.mesi < 1.5 ? 'poco più di un mese' : `circa ${Math.floor(n.mesi)} mesi`}, contando solo questo lavoro.`), p('Dal sesto mese cala del 3% ogni mese. La domanda va fatta all\'INPS entro 68 giorni.')] : p('Per la NASpI servono almeno 13 settimane di contributi negli ultimi quattro anni: contando solo questo lavoro non ci arrivi. Aggiungi quelli precedenti.')) : [p('La NASpI è per chi perde il lavoro senza volerlo. Fanno eccezione la giusta causa e alcuni casi legati a maternità e paternità.'), p('Attento anche dopo: se ti dimetti da un posto fisso e perdi quello nuovo entro 12 mesi, servono almeno 13 settimane di contributi nel lavoro nuovo.')],
        tenue(`Importi INPS ${NASPI.anno}: 75% della paga media fino a ${euro(NASPI.soglia)}, poi il 25%, massimo ${euro(NASPI.massimo)} al mese.`)),
      blocco('Prima di firmare', p('Aspetta di avere in mano il contratto nuovo, firmato. Poi conserva l\'ultima busta e la CU: servono al nuovo datore e per il 730.')) ] };
  }, dato).pagina;
}

// ---- Due offerte ----
const vuota = () => ({ ral: '', ore: '40', ferie: '20', buono: '', sede: '5', minuti: '', viaggio: '', benefit: '' });
const O = Object.fromEntries(['A', 'B'].flatMap(l => Object.entries(vuota()).map(([k, v]) => [k + l, v])));
export function paginaOfferte({ barra, piede, dato }) {
  if (dato?.ral) O.ralA = String(Math.round(dato.ral));
  return strumento(barra, piede, O, c => {
    const due = (nome, k, aiuto) => el('fieldset', { className: 'due' }, el('legend', {}, nome), ['A', 'B'].map(l => c.testo(l, k + l, null, '0', { ariaLabel: `${nome}, offerta ${l}` })), aiuto && el('small', {}, aiuto));
    return [due('Lordo di tutto l\'anno (RAL)', 'ral', 'A è la prima, o il lavoro di adesso. B è la seconda.'), c.altro('Ore, ferie, strada, buoni pasto.', due('Ore a settimana', 'ore'), due('Ferie e permessi, in giorni l\'anno', 'ferie', 'Sono già pagati nella RAL: averne di più vuol dire lavorare meno per gli stessi soldi.'),
      due('Giorni in sede a settimana', 'sede'), due('Minuti di strada, sola andata', 'minuti'), due('Spesa di viaggio al mese', 'viaggio'), due('Buono pasto, per ogni giorno in sede', 'buono'), due('Altri benefit, in euro l\'anno', 'benefit', 'Welfare, assicurazione sanitaria, premio sicuro.'))];
  }, () => {
    const leggi = l => Object.fromEntries(Object.keys(vuota()).map(k => [k, num(O[k + l])])), ok = d => fra(d.ral, 1000, 500000) && fra(d.ore, 4, 60) && fra(d.ferie, 0, 100) && fra(d.sede, 0, 7) && fra(d.minuti, 0, 300) && fra(d.buono, 0, 50) && fra(d.viaggio, 0, 3000) && fra(d.benefit, 0, 100000);
    const a = leggi('A'), b = leggi('B');
    if (!ok(a) || !ok(b)) return manca('Quale offerta vale di più?', O.ralA && O.ralB ? 'Controlla i numeri: ore a settimana fra 4 e 60, giorni in sede fino a 7, minuti di strada fino a 300.' : 'Scrivi le due cifre e te lo dico.');
    const x = offerta(a), y = offerta(b), soldi = y.valore - x.valore, ora = y.allOra - x.allOra, pari = Math.abs(ora) < 0.1;
    const frase = Math.abs(soldi) < 50 ? 'In un anno i soldi sono quasi gli stessi: guarda il tempo.' : `In un anno la ${soldi > 0 ? 'B' : 'A'} ti lascia circa ${tondo(Math.abs(soldi))} in più${!pari && Math.sign(soldi) !== Math.sign(ora) ? ', ma ti prende più tempo di quanto rende' : ''}.`;
    return { prima: pari ? 'Per ogni ora' : 'Per ogni ora vale di più', grande: pari ? 'Sono pari' : `La ${ora > 0 ? 'B' : 'A'}`, frase, esito: [
      blocco('Quanto resta per ogni ora', barre([['A', x.allOra, ora <= 0 ? 'tu' : '', `${x.tempo.toLocaleString('it-IT', { useGrouping: 'always' })} ore l'anno`, euro(x.allOra)], ['B', y.allOra, ora > 0 ? 'tu' : '', `${y.tempo.toLocaleString('it-IT', { useGrouping: 'always' })} ore l'anno`, euro(y.allOra)]]), tenue('Contando anche il tempo per strada.')),
      blocco('Quanto resta in un anno', ...[['A', x], ['B', y]].map(([l, d]) => riga(`Offerta ${l}`, el('b', {}, tondo(d.valore)), conto([['Netto', tondo(d.netto)], d.buoni > 0 && ['Buoni pasto', '+' + tondo(d.buoni)], d.benefit > 0 && ['Altri benefit', '+' + tondo(d.benefit)], d.viaggio > 0 && ['Viaggio', '−' + tondo(d.viaggio)], ['Ore per strada', String(d.strada)]])))),
      blocco('Quello che i numeri non dicono', p('Cosa impari, chi ti segue, se è a termine o fisso, se puoi crescere. Al primo lavoro spesso pesano più di 50 € al mese.'), p('Chiedi sempre: livello, CCNL, numero di mensilità, durata della prova. Senza questi, una RAL non si può confrontare.')),
      tenue(`Stima con le regole ${ANNO_REGOLE}, senza le tasse di Regione e Comune. Conto 250 giorni lavorativi l'anno, meno ferie e permessi.`) ] };
  }).pagina;
}

// ---- Quanto vale un'ora in più ----
const E = { ccnl: '', tipo: '0', percento: '15', ral: '', mensilita: 14, ore: '10', agevolata: true };
const GENERICI = [['Di giorno', 15], ['Di notte', 50, true], ['Di domenica o festa', 30, true]];
export function paginaOraExtra({ barra, piede, s, dato }) {
  if (dato?.ral) E.ral = String(Math.round(dato.ral));
  const paghe = CONTRATTI[s?.ccnl]?.paghe; if (paghe && E.ccnl !== s.ccnl) Object.assign(E, { ccnl: s.ccnl, mensilita: paghe.mensilita, tipo: '0' });
  const tipi = () => CONTRATTI[E.ccnl]?.paghe?.extra || GENERICI;
  return strumento(barra, piede, E, c => { if (!tipi()[E.tipo]) E.tipo = '0'; return [
    c.paga(),
    c.scelta('Che ora è?', 'tipo', tipi().map(([n, q], i) => [i, CONTRATTI[E.ccnl]?.paghe?.extra ? `${n}: +${q}%` : n]), null, true),
    c.altro('Contratto, numero di ore, maggiorazione.', c.scelta('Contratto', 'ccnl', [['', 'Un altro, o non lo so'], ...PAGHE.map(([k, q]) => [k, `${q.nome}, ${k}`])], null, true),
    !CONTRATTI[E.ccnl]?.paghe?.extra && c.testo('Maggiorazione, in percentuale', 'percento', 'È nel tuo contratto, alla voce «straordinario». 15 è solo un esempio.'),
    c.testo('Quante ore?', 'ore', 'In un mese. Solo quelle oltre l\'orario pieno: se sei part-time le regole sono diverse.'), c.scelta('Mensilità', 'mensilita', MENSILITA),
    tipi()[E.tipo][2] && c.spunta(`Nel ${ANNO_REGOLE - 1} ho guadagnato meno di 40.000 €`, 'agevolata', `Se è così, nel ${ANNO_REGOLE} la maggiorazione di notte e nei festivi è tassata solo al 15%, fino a 1.500 € l'anno.`))]; }, () => {
    const x = CONTRATTI[E.ccnl]?.paghe, t = tipi()[E.tipo], ral = num(E.ral), ore = num(E.ore), percento = x?.extra ? t[1] : num(E.percento);
    if (!(fra(ral, 5000, 300000) && fra(ore, 0.5, 250) && fra(percento, 0, 150))) return manca('Quanto vale un\'ora in più?', E.ral ? 'Controlla: ore fra mezza e 250, maggiorazione fino a 150%.' : 'Dimmi quanto prendi: ti dico cosa ti resta.');
    const r = oraExtra({ ral, mensilita: +E.mensilita, divisore: x?.divisore || 173, fattore: x?.fattoreExtra || 1, percento, ore, agevolata: !!t[2] && E.agevolata }), n = r.netto / ore, normale = anno1(ral) / 2080;
    return { prima: 'Per ogni ora in più ti restano circa', grande: euro(Math.max(0, n)), frase: `Netti. Per ${ore.toLocaleString('it-IT')} ore fanno ${tondo(r.netto)}, su ${tondo(r.lordo)} lordi.`, esito: [
      blocco('Dove vanno 100 € di straordinario', barre([['A te', r.su100, 'tu', '', tondo(r.su100)], ['Contributi e tasse', 100 - r.su100, '', '', tondo(100 - r.su100)]]), p('Si paga più che sul resto della paga, perché ogni euro in più finisce nello scaglione più alto e riduce gli sconti che hai già. Ma non ci perdi: quello che avevi prima resta tassato come prima.'), r.su100 < 45 && tenue('Qui resta poco perché con queste ore gli sconti sulle tasse calano in fretta.')),
      blocco('Confronta con un\'ora normale', barre([['Ora in più', Math.max(0, n), 'tu', '', euro(Math.max(0, n))], ['Ora normale', normale, '', 'netto dell\'anno diviso 2.080 ore', euro(normale)]])),
      blocco('Da sapere', el('div', { className: 'righe' }, riga('Come nasce l\'ora lorda', null, p(`La paga di un mese divisa per ${x?.divisore || 173} fa ${euro(r.ora)}${x?.fattoreExtra ? ', contando anche un dodicesimo di tredicesima e di premio annuo' : ''}. Poi si aggiunge il ${perc(percento)}.${x ? '' : ' Il tuo contratto può usare un altro divisore.'}`)),
        riga('Banca ore', null, p('In alcune aziende le ore in più diventano riposo invece che soldi. Controlla dove finiscono: se non sono nel cedolino né fra i permessi, chiedi.')),
        riga('Dove controllare', null, p(x?.doveExtra || 'Nel tuo contratto, alla voce «lavoro straordinario».')))) ] };
  }, dato).pagina;
}
const anno1 = ral => anno({ ral }).netto;

// ---- Il mio TFR ----
const T = { ral: '', passati: '1', anni: '10', inflazione: '2', rendimento: '3', azienda: '0' };
export function paginaTfr({ barra, piede, s, dato }) {
  if (dato?.ral) T.ral = String(Math.round(dato.ral)); if (s?.ccnl === 'H011' && T.azienda === '0') T.azienda = '1,55';
  return strumento(barra, piede, T, c => [
    c.paga(), c.testo('Anni già fatti in questa azienda', 'passati'), c.altro('Azienda o fondo pensione: anni e rendimento.', c.testo('Fra quanti anni ti serviranno?', 'anni', 'Per confrontare azienda e fondo da adesso in poi.'),
    c.testo('Quanto aggiunge l\'azienda nel fondo, in %', 'azienda', s?.ccnl === 'H011' ? '1,55% nel Commercio, con il fondo Fon.Te. Di solito solo se versi qualcosa anche tu.' : 'È nel tuo contratto. Di solito l\'azienda lo dà solo se versi qualcosa anche tu.'),
    c.testo('Quanto rende il fondo ogni anno, in %', 'rendimento', 'Nessuno può saperlo. 3 è lo stesso del TFR in azienda con l\'inflazione al 2%: così vedi solo l\'effetto di tasse e azienda. Prova anche 0, o un numero sotto zero.'), c.testo('Inflazione ogni anno, in %', 'inflazione', 'Il TFR in azienda cresce dell\'1,5% più tre quarti dell\'inflazione.'))], () => {
    const rend = Number(String(T.rendimento).replace('−', '-').replace(',', '.')), d = { ral: num(T.ral), anni: Math.round(num(T.anni)), inflazione: num(T.inflazione), rendimento: rend, azienda: num(T.azienda) }, passati = num(T.passati);
    if (!(fra(d.ral, 1000, 500000) && fra(d.anni, 1, 45) && fra(d.inflazione, 0, 15) && fra(rend, -10, 15) && fra(d.azienda, 0, 10) && fra(passati, 0, 50))) return manca('Quanto TFR ho?', T.ral ? 'Controlla i numeri: anni fra 1 e 45, rendimento fra −10 e 15.' : 'Sono soldi che ti danno quando vai via. Dimmi quanto prendi.');
    const r = dueTfr(d);
    return { prima: 'Ogni anno metti da parte circa', grande: tondo(r.quota), frase: `Lordi.${passati > 0 ? ` In ${passati === 1 ? 'un anno' : `${passati.toLocaleString('it-IT')} anni`} fanno circa ${tondo(r.quota * passati)}, se la paga è sempre stata questa.` : ''} Non lo vedi nel netto, ma è tuo.`, esito: [
      blocco(d.anni === 1 ? 'Fra un anno' : `Fra ${d.anni} anni`, tenue('Quanto ti resterebbe, tolte le tasse, del TFR messo via da adesso.'), barre([['Lasciato in azienda', r.azienda], ['Messo nel fondo pensione', r.fondo]]), p(`Nel fondo ${r.dato > 0 ? `ci sono anche ${tondo(r.dato)} messi dall'azienda, e ` : ''}la tassa finale è ${perc(r.tassaFondo * 100)} invece di circa ${perc(r.tassaAzienda * 100, 0)}. Ma il rendimento l'hai scritto tu: può andare meglio, peggio o sotto zero.`)),
      blocco('Le differenze vere', el('div', { className: 'righe' },
        riga('In azienda', null, p('Cresce poco ma sempre. Lo prendi quando vai via, per qualsiasi motivo. Dopo otto anni puoi chiederne una parte prima, per casa o cure.')),
        riga('Nel fondo pensione', null, p('Paghi meno tasse e spesso l\'azienda aggiunge soldi. In cambio sono vincolati: li prendi alla pensione, o prima solo in certi casi. E il valore può scendere.')),
        riga('La scelta è reversibile?', null, p('A metà. Dall\'azienda al fondo puoi passare quando vuoi. Dal fondo all\'azienda, di norma, no.')))),
      blocco('Hai 60 giorni', p('Se ti hanno assunto dal 1° luglio 2026 e non scegli entro 60 giorni, il TFR va da solo nel fondo pensione del tuo contratto. Non è per forza un male, ma sceglilo tu.')),
      tenue('È un confronto, non un consiglio: non so cosa ti serve e quando. Prima di scegliere leggi i costi del fondo sul sito della COVIP.') ] };
  }, dato).pagina;
}
