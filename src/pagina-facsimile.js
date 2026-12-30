// Un fac-simile di cedolino con i numeri letti: serve a orientarsi, non a sostituire quello vero.
// Nome, codice fiscale e azienda non li abbiamo e non li chiediamo: al loro posto c'è la nostra trama.
import { TESTO_IDR, eIdr } from './origine.js';
import { CONTRATTI } from './contratti.js';
import { cifra, contiTasse, contoVoce } from './conti.js';
import { giroContabile } from './controlli.js';
import { LIVELLI, QUALIFICA } from './livelli.js';
import { el, perc } from './pezzi.js';
import { parla } from './pizzeria.js';
import { sommaScritto } from './strumenti.js';
import { MESI, PER_ID, RATEI } from './voci.js';

const n2 = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
const maiuscola = t => t[0].toUpperCase() + t.slice(1);

// `spiega(voce)` dà la spiegazione lunga, `scegliVoce(v)` il menù per dare un nome a una riga non capita.
export function facsimile({ s, apri = {}, spiega, scegliVoce }) {
  const c = s.campi, lui = parla('Tocca qualsiasi casella e ti dico cos\'è.');
  const accendi = (nodo, titolo, testo, porta, ...altro) => { for (const x of carta.querySelectorAll('.accesa')) x.classList.remove('accesa'); nodo.classList.add('accesa'); lui.di(el('b', {}, `${titolo}. `), testo, ...altro, porta && apri[porta[0]] && el('button', { type: 'button', className: 'oltre', onclick: apri[porta[0]] }, porta[1])); };
  let numero = 0;
  const parte = (titolo, testo, porta, ...x) => { const n = ++numero, sez = el('section', {}, el('button', { type: 'button', className: 'capo', onclick: () => accendi(sez, titolo, testo, porta) }, el('i', {}, String(n)), titolo), x); return sez; };
  // ogni casella: [nome, valore, spiegazione, porta]. Valore null = coperto.
  const casella = ([nome, valore, spiega, porta]) => { const b = el('button', { type: 'button', onclick: () => accendi(b, nome, spiega, porta) }, el('small', {}, nome), valore === null ? el('span', { className: 'coperto', role: 'img', ariaLabel: 'coperto' }) : el('b', {}, valore)); return b; };
  const caselle = (...x) => el('div', { className: 'caselle' }, x.filter(Boolean).map(casella));
  const cifre = (...x) => caselle(...x.map(([n, v, ...y]) => v !== undefined && v !== null && [n, n2(v), ...y]));
  const guadagnato = (c.totComp ?? s.voci.reduce((t, v) => t + v.comp, 0)) - giroContabile(s);
  const riga = v => {
    const x = PER_ID[v.id], n = v.comp || v.tratt, conto = contoVoce(v), quota = n > 0 && guadagnato > 0 ? n / guadagnato * 100 : 0;
    const b = el('button', { type: 'button', className: 'voce', onclick: () => accendi(b, x?.nome || 'Voce che non conosco', x?.spiega || 'Questa riga non l\'ho capita: il testo è rimasto coperto. Cercala sul tuo foglio da questo importo e, se vuoi, dimmi cos\'è.', null,
      conto && el('span', { className: 'conto' }, conto), quota >= 0.1 && el('span', { className: 'conto' }, `Su 100 € guadagnati sono ${perc(quota).replace('%', ' €')}`), x ? el('details', { className: 'altro' }, el('summary', {}, el('span', {}, 'Dimmi di più')), spiega(x)) : scegliVoce(v)) },
      el('span', {}, x?.nome || 'Voce non riconosciuta'), el('span', {}, v.comp ? n2(v.comp) : ''), el('span', {}, v.tratt ? n2(v.tratt) : '')); return b; };
  // I conti di una parte: chiusi, per chi vuole vederli.
  const passi = lista => lista.length > 0 && el('details', { className: 'conti' }, el('summary', {}, el('span', {}, 'Come si arriva a queste cifre')), lista.map(x => el('div', {}, el('b', {}, x.titolo), el('ol', {}, x.passi.map(([t, v]) => el('li', {}, el('span', {}, t), el('span', {}, v))), el('li', { className: 'fa' }, el('span', {}, 'fa'), el('b', {}, `${cifra(x.fa)}${x.torna ? ' ✓' : ''}`)), x.torna === false && el('li', {}, el('span', {}, 'sul foglio'), el('span', {}, cifra(x.foglio)))), x.nota && el('small', {}, x.nota))));
  const ivs = s.voci.filter(v => ['ivs', 'ivs1', 'ivs1meno'].includes(v.id)).reduce((t, v) => t + v.tratt, 0), netta = c.irpefNetta ?? s.voci.find(v => v.id === 'irpef')?.tratt, f = x => x.toLocaleString('it-IT', { maximumFractionDigits: 2 });
  const comp = c.totComp ?? s.voci.reduce((t, v) => t + v.comp, 0), tratt = c.totTratt ?? s.voci.reduce((t, v) => t + v.tratt, 0), giro = giroContabile(s) > 0;

  // la paga di partenza: i pezzi fissi scritti in alto, prima di giorni, ore e trattenute
  const w = s.scritto || {}, minimo = sommaScritto(s.scritto), oltre = (w.superAss || 0) + (w.superNo || 0) + (w.super || 0), resto = s.mensile > 0 && minimo > 0 ? Math.round((s.mensile - minimo - oltre - (w.integrazioni || 0) - (w.scatti || 0)) * 100) / 100 : 0, mens = CONTRATTI[s.ccnl]?.paghe?.mensilita;
  const partenza = () => (s.mensile > 0 || minimo > 0) && parte('La paga di partenza', 'La tua paga fissa per un mese intero, prima di straordinari, assenze e trattenute. È il numero da guardare quando firmi un contratto o chiedi un aumento: tutto il resto si calcola da qui.', ['stipendio', 'Quanto salirà?'],
    cifre(['Paga base', w.base, 'Il minimo del tuo livello, deciso dal contratto nazionale. Sale quando il contratto viene rinnovato.'], ['Contingenza', w.contingenza || undefined, 'Una parte fissa nata per seguire il costo della vita. Oggi è ferma, ma fa parte del minimo.'],
      ['EDR', w.edr || undefined, 'Elemento distinto della retribuzione: pochi euro fissi, uguali per tutti.'], ['EAR', w.ear || undefined, 'Un\'altra parte fissa prevista dal contratto. Si somma al minimo.'],
      ['Superminimo', oltre || undefined, `Quello che l'azienda ti dà in più del minimo.${w.superAss ? ' Il tuo è assorbibile: quando il minimo sale, può scendere della stessa cifra e la paga resta uguale.' : ''}`, ['superminimo', 'Guarda come funziona']],
      ['Integrazioni', w.integrazioni || undefined, 'Soldi in più rispetto al contratto nazionale. Vengono da un accordo dell\'azienda o da uno fatto con te: la busta non dice quale. In «Contratto» trovi la domanda da fare.'], ['Scatti di anzianità', w.scatti || undefined, 'Aumenti che arrivano con gli anni nella stessa azienda. Quanto e ogni quanto lo dice il contratto.'],
      eIdr(s, resto) ? ['IDR', resto, TESTO_IDR] : [oltre || w.integrazioni || w.scatti ? 'Altre voci fisse' : 'Il resto', resto > 0.05 ? resto : undefined, 'Quello che prendi oltre al minimo: può essere superminimo, scatti o altre voci fisse.', ['superminimo', 'Cos\'è il superminimo?']], ['Paga di un mese', s.mensile || undefined, `La retribuzione mensile: la somma dei pezzi fissi. ${mens ? `Moltiplicata per ${mens} mensilità dà la RAL.` : 'Moltiplicata per le mensilità dà la RAL.'}`],
      ['Paga di un giorno', s.giornaliera || undefined, 'La paga del mese divisa per i giorni che il contratto conta in un mese, spesso 26. Serve per ferie, festività e assenze.'], ['Paga di un\'ora', s.oraria || undefined, 'La paga del mese divisa per il divisore orario del contratto. Da qui si calcolano gli straordinari.']),
    minimo > 0 && s.mensile > 0 && passi([{ titolo: 'Paga di un mese', passi: [['Paga base', w.base], ['Contingenza', w.contingenza], ['EDR', w.edr], ['EAR', w.ear], ['Superminimo', oltre], ['Integrazioni', w.integrazioni], ['Scatti di anzianità', w.scatti], [eIdr(s, resto) ? 'IDR' : 'Altre voci fisse', resto]].filter(x => x[1] > 0.05).map(([t, v]) => [t, cifra(v)]), fa: s.mensile, torna: null }]));

  const carta = el('div', { className: 'cedolino' }, el('span', { className: 'timbro', ariaHidden: 'true' }, 'FAC-SIMILE'),
    parte('Chi paga e chi lavora', 'Qui c\'è scritto chi sei e con che regole lavori. Tocca una casella per volta.', null,
      caselle(['Azienda', null, 'Chi ti assume e ti paga. Con un\'agenzia per il lavoro qui trovi l\'agenzia, non il posto dove vai ogni giorno.'], ['Dipendente', null, 'Sei tu. Controlla che nome e indirizzo siano giusti.'],
        ['Codice fiscale', null, 'La sigla che ti identifica per tasse e pensione. Se è sbagliata, i contributi possono finire a un altro: controllala.'], ['Mese', s.mese ? `${maiuscola(MESI[s.mese - 1])} ${s.anno || ''}` : '—', 'Il mese che ti stanno pagando. Attenzione: straordinari e assenze a volte sono quelli del mese prima.'],
        ['Contratto', s.ccnl ? `${s.ccnl}${CONTRATTI[s.ccnl]?.nome ? `, ${CONTRATTI[s.ccnl].nome}` : ''}` : '—', 'È il CCNL, il contratto collettivo nazionale: le regole del tuo settore, uguali in tutta Italia. Decide paga minima, ferie, straordinari. La sigla è il suo codice.'],
        ['Livello', s.livello ? s.livello.toUpperCase() : '—', `Il tuo gradino nella scala del contratto: decide la paga minima.${LIVELLI[s.ccnl]?.[s.livello] ? ` Chi sta qui: ${LIVELLI[s.ccnl][s.livello][0][0].toLowerCase()}${LIVELLI[s.ccnl][s.livello][0].slice(1)}` : ''}`, ['livelli', 'Guarda tutta la scala']],
        ['Qualifica', s.qualifica ? maiuscola(s.qualifica) : '—', `${QUALIFICA[s.qualifica] || 'Dice che tipo di lavoratore sei: operaio, impiegato, quadro o dirigente.'} Non dice quanto sei bravo e non decide il minimo: per quello c'è il livello.`, ['livelli', 'Livello o qualifica?']])),
    partenza(),
    s.voci.length > 0 && parte('Le voci del mese', `Il cuore del foglio. A sinistra le competenze, cioè quello che guadagni. A destra le trattenute, cioè quello che ti tolgono. Tocca una riga.${giro ? ' Alcune compaiono da tutte e due le parti e si annullano: è normale.' : ''}`, null,
      el('div', { className: 'voce testata', ariaHidden: 'true' }, el('span', {}, 'Voce'), el('span', {}, 'Competenze'), el('span', {}, 'Trattenute')), s.voci.map(riga)),
    s.fuori?.length > 0 && parte('Fuori dal netto', 'Sono scritti sulla busta, ma non fanno parte dei soldi del bonifico. Sono comunque tuoi: li ricevi in un altro modo.', null,
      cifre(...s.fuori.map(v => [PER_ID[v.id].nome, v.comp, `${v.id === 'mensa' ? 'I buoni pasto li ricevi a parte, di solito su una tessera o un\'app. Controlla che siano quanti i giorni che ti spettano.' : PER_ID[v.id].spiega}${contoVoce(v) ? ` Il conto: ${contoVoce(v)}.` : ''}`]))),
    (c.impPrev || ivs > 0) && parte('Contributi INPS', 'L\'INPS è l\'ente pubblico che paga le pensioni, e anche malattia, maternità e disoccupazione. Lo finanziano i contributi di chi lavora e delle aziende, più una parte di tasse.', ['pensione', 'Dove vanno i contributi'],
      cifre(['Imponibile INPS', c.impPrev, 'La parte di paga su cui si calcolano i contributi. Di solito è quasi tutto il lordo del mese: restano fuori, per esempio, i buoni pasto fino a un certo importo.'], ['Contributi tolti', ivs || undefined, 'La tua parte per la pensione: di solito il 9,19% dell\'imponibile. L\'azienda ne versa molti di più, ma qui non si vedono.', ['pensione', 'Quanto valgono per me']]), ivs > 0 && c.impPrev > 0 && passi([{ titolo: 'Contributi tolti', passi: [['Imponibile INPS', cifra(c.impPrev)], [`× ${(ivs / c.impPrev * 100).toLocaleString('it-IT', { maximumFractionDigits: 2 })}%`, '']], fa: ivs, torna: null }])),
    (c.impFisc || c.irpefLorda) && parte('Tasse', 'L\'IRPEF è la tassa sul reddito delle persone. Si calcola su quello che resta tolti i contributi, poi si tolgono gli sconti.', ['tasse', 'Dove vanno le mie tasse'],
      cifre(['Imponibile fiscale', c.impFisc, 'La paga meno i contributi: è su questa cifra che si calcolano le tasse.'], ['IRPEF lorda', c.irpefLorda, 'La tassa prima degli sconti. Va a scaglioni: 23% sulla prima parte, poi di più, ma solo su quello che supera la soglia.'], ['Detrazione lavoro', c.detrLav, 'Uno sconto sulle tasse per chi è dipendente. Più guadagni, più si riduce.'], ['Altra detrazione', c.ultDetr, 'Lo sconto in più per i redditi fra 20.000 e 40.000 €, chiamato anche taglio del cuneo.'], ['Per familiari', c.detrFam, 'Lo sconto per chi mantiene coniuge, figli o altri parenti.'], ['IRPEF netta', netta, 'Quella che paghi davvero: la lorda meno gli sconti. La ritrovi fra le trattenute.', ['tasse', 'Dove vanno a finire']]), passi(contiTasse(s))),
    s.ratei?.length > 0 && parte('Ferie e permessi', `Il contatore del tuo riposo. Prima: rimaste dall'anno scorso. Maturate: guadagnate quest'anno. Godute: già usate. Saldo: quelle che ti restano. ${s.ore ? 'Sono in ore: diviso 8 fanno i giorni.' : 'Guarda se sono ore o giorni.'}`, null,
      el('div', { className: 'voce rateo testata' }, ['', 'Prima', 'Maturate', 'Godute', 'Saldo'].map(t => el('span', {}, t))), s.ratei.map(r => { const x = RATEI.find(y => y.id === r.id), b = el('button', { type: 'button', className: 'voce rateo', onclick: () => accendi(b, x.nome, x.spiega) }, [x.nome, ...(r.aMano ? ['–', '–', '–'] : [f(r.residuo), f(r.maturato), f(r.goduto)]), f(r.saldo)].map(t => el('span', {}, t))); return b; })),
    parte('Il totale', 'Competenze meno trattenute: quello che resta è il netto, cioè i soldi che arrivano sul conto. Guarda che il bonifico sia uguale.', null, cifre(['Totale competenze', comp, 'Tutto quello che hai guadagnato questo mese, prima di togliere qualcosa. È il lordo.'], ['Totale trattenute', tratt, 'Tutto quello che ti hanno tolto: contributi, tasse e altre voci.']), el('div', { className: 'nettone' }, el('span', {}, 'Netto in busta'), el('b', {}, `${n2(c.netto ?? comp - tratt)} €`))));
  return el('div', { className: 'banco' }, carta, el('div', { className: 'segue' }, lui.nodo), el('p', { className: 'tenue' }, 'È un disegno per capire, non un documento: non vale come busta paga. Il tuo foglio può avere le parti in un altro ordine, ma ci sono quasi sempre tutte.'));
}
