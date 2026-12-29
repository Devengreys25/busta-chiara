import esempio from '../prove/cedolini/esempio.pdf';
import { pezziDaPdf } from './pdf.js';
import { leggi } from './lettura.js';
import { controlla, euro, giroContabile, ogniCento } from './controlli.js';
import { CAMPI, MESI, PER_ID, RATEI, VOCI } from './voci.js';
import { ARCHIVIO_CNEL, CONTRATTI, SITUAZIONI, diArticoli } from './contratti.js';
import { CHI, PAROLE, PERCHE } from './perche.js';
import { confronta, netto as nettoDi, perchéNo } from './confronta.js';
import { paginaConfronta } from './pagina-confronta.js';
import { paginaSimula } from './pagina-simula.js';
import { disegnaCopia, testoCopia, GRUPPI } from './copia.js';

const app = document.getElementById('app');
let s = null, origine = '', situazione = '';

// Costruisce elementi con textContent: niente HTML montato a mano.
function el(tag, prop = {}, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(prop)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...figli.flat(Infinity).filter(f => f !== null && f !== undefined && f !== false));
  return e;
}
const mostra = (...x) => { app.replaceChildren(...x.flat(Infinity).filter(Boolean)); };

async function copiaTesto(testo, b) {
  const prima = b.textContent;
  try { await navigator.clipboard.writeText(testo); b.textContent = 'Copiato'; }
  catch { b.textContent = 'Non riesco: tieni premuto sul testo per copiarlo'; }
  setTimeout(() => { b.textContent = prima; }, 2500);
}

function inizio(errore) {
  s = null;
  const file = el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, onchange: async e => { const f = [...e.target.files]; if (f.length > 1) apriTanti(f); else if (f[0]) apri(await f[0].arrayBuffer(), 'tuo'); } });
  mostra(
    el('div', { className: 'marca' }, 'Busta Chiara'),
    el('h1', {}, 'Cosa è successo ai tuoi soldi questo mese?'),
    el('p', { className: 'frase' }, 'Apri il PDF della busta paga. Ti spiego ogni riga come farebbe un amico che ci capisce: cos\'è, perché c\'è, chi l\'ha deciso e dove sta scritto.'),
    errore && el('p', { role: 'alert' }, errore),
    el('div', { className: 'azioni' },
      el('label', { className: 'scegli primo' }, 'Scegli il PDF del cedolino', file),
      el('p', { className: 'tenue', style: 'margin:0' }, 'Scegline due e ti dico perché il netto è cambiato.'),
      el('button', { onclick: () => { mostra(paginaSimula(el, testata, piede)); scrollTo(0, 0); } }, 'Simula che busta aspettarti'),
      el('div', { className: 'azioni due', style: 'margin:0' },
        el('button', { onclick: () => apri(esempio.slice().buffer, 'esempio') }, 'Guarda un esempio'),
        el('button', { onclick: aMano }, 'Scrivo i numeri a mano'))),
    el('div', { className: 'busta trama' }, el('div', {},
      el('b', {}, 'Il cedolino non esce dal tuo telefono.'),
      el('p', {}, 'La pagina ha le connessioni bloccate. Vuoi la prova? Attiva la modalità aereo e poi scegli il file: funziona lo stesso.'),
      el('p', { style: 'margin-bottom:0' }, 'Tengo solo le voci di paga che conosco e i loro importi. Nome, codice fiscale, IBAN e azienda non vengono conservati.'))),
    piede());
}
const piede = () => el('p', { className: 'piede tenue' }, 'Versione di prova, con le regole 2026 per i dipendenti privati. È un aiuto per capire, non sostituisce un consulente del lavoro, un CAF o un sindacato.');

async function apri(dati, da) {
  mostra(el('p', { className: 'frase', role: 'status' }, 'Leggo il cedolino…'));
  try {
    const pezzi = await pezziDaPdf(new Uint8Array(dati));
    if (pezzi.length < 5) return inizio('Questo PDF è una foto o una scansione: non contiene testo e per ora non so leggerlo. Puoi scrivere i numeri a mano.');
    s = leggi(pezzi);
  } catch (e) {
    return inizio(e?.name === 'PasswordException' ? 'Il PDF è protetto da password. Aprilo, salvane una copia senza password e riprova.' : 'Non riesco ad aprire questo file. Controlla che sia il PDF del cedolino, oppure scrivi i numeri a mano.');
  }
  origine = da;
  if (s.agenzia && s.campi.totComp === undefined) return inizio('Questo è il foglio del tuo rapporto con l\'agenzia, e non ha un netto: è normale. Cerca l\'altro cedolino dello stesso mese, quello dell\'assegnazione. È lì che ci sono le voci di paga.');
  situazione = s.agenzia ? 'agenzia' : situazione === 'agenzia' ? '' : situazione;
  if (!s.voci.length && !Object.keys(s.campi).length) return inizio('Ho aperto il PDF, ma non riconosco questa impaginazione. Puoi scrivere i numeri a mano: li trovi quasi tutti in fondo al cedolino.');
  risultato(); scrollTo(0, 0);
}

// Più file insieme: si scartano i fogli vuoti delle agenzie e si confrontano gli ultimi due mesi.
async function apriTanti(file, gia = []) {
  mostra(el('p', { className: 'frase', role: 'status' }, 'Leggo i cedolini…'));
  const letti = [...gia];
  for (const f of file) {
    try { const x = leggi(await pezziDaPdf(new Uint8Array(await f.arrayBuffer()))); if (Number.isFinite(nettoDi(x))) letti.push(x); } catch { /* un file che non si apre non ferma gli altri */ }
  }
  const mesi = letti.filter((x, i) => x.mese && letti.findIndex(y => y.mese === x.mese && y.anno === x.anno) === i).sort((p, q) => p.anno - q.anno || p.mese - q.mese).slice(-2);
  origine = 'tuo';
  if (mesi.length === 2 && !perchéNo(...mesi)) { mostraConfronto(...mesi); return; }
  if (gia[0]) { s = gia[0]; risultato('Non sono riuscito a confrontarli: mi serve il cedolino con il netto di un altro mese.'); scrollTo(0, 0); return; }
  if (letti[0]) { s = letti[0]; situazione = s.agenzia ? 'agenzia' : ''; risultato('Ho trovato un solo mese con un netto, quindi ti mostro quello.'); scrollTo(0, 0); return; }
  inizio('In questi file non trovo un cedolino con il netto. Prova ad aprirne uno alla volta.');
}
function mostraConfronto(a, b) {
  mostra(paginaConfronta(el, testata, piede, confronta(a, b), x => { s = x; situazione = s.agenzia ? 'agenzia' : ''; risultato(); scrollTo(0, 0); }));
  scrollTo(0, 0);
}

function aMano() {
  s = { ccnl: null, mese: null, anno: 2026, voci: [], campi: {}, coperti: null }; origine = 'mano';
  mostra(testata(), el('h1', {}, 'Scrivi quello che trovi'), el('p', { className: 'tenue' }, 'Bastano i primi tre numeri. Con gli altri controllo anche contributi e tasse.'), modulo(), piede());
  scrollTo(0, 0);
}
const testata = () => el('div', { className: 'marca' }, 'Busta Chiara', el('button', { onclick: () => inizio() }, 'Ricomincia'));

function modulo() {
  const leggiNum = t => { const p = t.trim().replace(/[€\s]/g, ''); if (!p) return undefined; const n = Number(p.includes(',') ? p.replace(/\./g, '').replace(',', '.') : p); return Number.isFinite(n) ? n : NaN; };
  const scrivi = n => Number.isFinite(n) ? n.toLocaleString('it-IT', { minimumFractionDigits: 2, useGrouping: false }) : '';
  const mese = el('select', { ariaLabel: 'Mese' }, el('option', { value: '' }, 'Mese'), MESI.map((m, i) => el('option', { value: i + 1, selected: s.mese === i + 1 }, m)));
  const anno = el('input', { type: 'text', inputMode: 'numeric', ariaLabel: 'Anno', value: s.anno || '' });
  const campi = CAMPI.map(c => [c.id, el('input', { type: 'text', inputMode: 'decimal', value: scrivi(s.campi[c.id]) }), c.nome]);
  const ivs = s.voci.find(v => v.id === 'ivs'), extra = [['ivs', 'Contributi INPS tolti'], ['addreg', 'Addizionale regionale'], ['addcom', 'Addizionale comunale']];
  const aMano = origine === 'mano' ? extra.map(([id, nome]) => [id, el('input', { type: 'text', inputMode: 'decimal', value: scrivi(s.voci.find(v => v.id === id)?.tratt) }), nome]) : [];
  const avviso = el('p', { role: 'alert', hidden: true }, 'Un numero non si legge. Scrivilo così: 1234,56');
  const righe = x => x.map(([, i, nome]) => el('label', { className: 'num' }, nome, i));
  return el('form', { onsubmit: e => {
    e.preventDefault();
    const nuovi = {}; let male = false;
    for (const [id, i] of campi) { const n = leggiNum(i.value); if (Number.isNaN(n)) male = true; else if (n !== undefined) nuovi[id] = n; }
    const voci = [];
    for (const [id, i] of aMano) { const n = leggiNum(i.value); if (Number.isNaN(n)) male = true; else if (n) voci.push({ id, comp: 0, tratt: n }); }
    avviso.hidden = !male; if (male) return;
    s.campi = nuovi; s.mese = +mese.value || null; s.anno = +anno.value || null;
    if (origine === 'mano') { s.voci = voci; if (nuovi.irpefNetta) s.voci.push({ id: 'irpef', comp: 0, tratt: nuovi.irpefNetta }); }
    risultato(); scrollTo(0, 0);
  } }, el('div', { className: 'coppia' }, mese, anno), righe(campi.slice(0, 3)), righe(aMano), righe(campi.slice(3)), avviso, el('button', { className: 'primo', type: 'submit', style: 'width:100%;margin-top:1rem' }, 'Aggiorna i conti'));
}

function risultato(avviso) {
  const c = s.campi, esiti = controlla(s), cento = ogniCento(s);
  if (origine === 'mano') for (let i = esiti.length; i--;) if (/^somma(Comp|Tratt)$/.test(esiti[i].id)) esiti.splice(i, 1);
  const chiedi = esiti.filter(x => x.stato === 'chiedi'), ok = esiti.filter(x => x.stato === 'ok'), boh = esiti.filter(x => x.stato === 'boh');
  const ignote = cento?.find(p => p.id === 'ignote')?.euro || 0;
  const quando = s.mese ? `${'ao'.includes(MESI[s.mese - 1][0]) ? 'Ad' : 'A'} ${MESI[s.mese - 1]}` : 'In questo mese';
  const netto = c.netto ?? (c.totComp - c.totTratt);
  const tot = (c.totComp ?? s.voci.reduce((t, v) => t + v.comp, 0)) - giroContabile(s);
  const n = (q, uno, tanti) => q === 1 ? `1 ${uno}` : `${q} ${tanti}`;

  mostra(testata(),
    avviso && el('p', { role: 'alert' }, avviso),
    origine === 'esempio' && el('p', { className: 'tenue' }, 'Questo è un esempio: persona, azienda e numeri sono inventati.'),
    el('h1', {}, Number.isFinite(netto) ? `${quando} ti arrivano ${euro(netto)}` : `${quando} non trovo il netto`),
    cento && el('p', { className: 'frase' }, `Ne hai guadagnati ${euro(tot)}. ${Number.isFinite(netto) ? `Gli altri ${euro(Math.max(0, tot - netto))} non sono spariti: ecco chi li ha presi.` : ''}`),
    s.mese && Number.isFinite(netto) && origine === 'tuo' && el('label', { className: 'scegli', style: 'min-height:2.9rem;font-size:1rem;margin-top:1rem' }, 'Perché è cambiato? Confronta un altro mese', el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, onchange: e => apriTanti([...e.target.files], [s]) })),
    ignote > 0 && origine !== 'mano' && el('p', { role: 'alert' }, `Ho letto solo una parte del cedolino: non so dirti cosa sono ${euro(ignote)} di trattenute. Il netto e i totali restano validi. In fondo trovi un rapporto da copiare, senza dati tuoi, per aiutarci a leggere questo modulo.`),
    cento && [el('h2', {}, 'Ogni 100 € che guadagni'), pallini(cento),
      el('ul', { className: 'legenda' }, cento.filter(p => p.euro > 0).map(p => el('li', {}, el('i', { className: p.id }), el('span', {}, GRUPPI[p.id].nome), el('b', {}, `${p.su100} €`), el('small', {}, `${euro(p.euro)} questo mese. ${GRUPPI[p.id].spiega}`))))],
    contratto(),
    s.voci.length && origine !== 'mano' ? [el('h2', {}, 'Riga per riga, senza dare niente per scontato'), el('p', { className: 'tenue' }, 'Tocca una riga: ti dico cos\'è, perché c\'è e dove controllare.'),
      s.voci.map(rigaVoce)] : null,
    accumuli(),
    el('h2', {}, 'I conti tornano?'),
    el('p', {}, [ok.length && n(ok.length, 'controllo torna', 'controlli tornano'), chiedi.length && n(chiedi.length, 'cosa da chiedere', 'cose da chiedere'), boh.length && `${boh.length} che da qui non posso verificare`].filter(Boolean).join(', ') + '.'),
    chiedi.map(x => el('div', { className: 'chiedi' }, el('h3', {}, 'Da chiedere: ' + x.titolo.charAt(0).toLowerCase() + x.titolo.slice(1)), el('p', {}, x.testo),
      el('blockquote', {}, x.domanda), el('button', { onclick: e => copiaTesto(x.domanda, e.currentTarget) }, 'Copia la domanda per l\'ufficio paghe'), fonte(x))),
    [...ok, ...boh].map(x => el('details', {}, el('summary', {}, el('span', {}, x.titolo), el('span', { className: 'stato ' + x.stato }, x.stato === 'ok' ? 'Torna' : 'Non verificabile')), el('p', {}, x.testo), fonte(x))),
    el('h2', {}, 'Le parole che tutti danno per scontate'),
    PAROLE.map(([p, t]) => el('details', {}, el('summary', {}, el('span', {}, p)), el('p', {}, t))),
    el('h2', {}, 'I numeri che ho letto'),
    el('p', { className: 'tenue' }, 'Confrontali con il foglio. Se uno è sbagliato, correggilo.'),
    el('details', {}, el('summary', {}, el('span', {}, 'Correggi i numeri')), el('div', {}, modulo())),
    s.coperti && copertura(),
    cento && condividi(cento),
    piede());
}
const fonte = x => x.fonte && el('p', { className: 'tenue' }, 'Regola: ', x.fonte.url ? el('a', { href: x.fonte.url, target: '_blank', rel: 'noopener noreferrer' }, x.fonte.nome) : x.fonte.nome);
const pallini = cento => el('div', { className: 'cento', role: 'img', ariaLabel: cento.map(p => `${GRUPPI[p.id].nome}: ${p.su100} euro su 100`).join(', ') }, cento.flatMap(p => Array.from({ length: p.su100 }, () => el('i', { className: p.id }))));

// Ridisegna la pagina senza perdere il punto in cui si era, né le righe aperte.
function aggiorna() {
  const y = scrollY, aperte = [...document.querySelectorAll('details')].map(d => d.open);
  risultato();
  document.querySelectorAll('details').forEach((d, i) => { d.open = !!aperte[i]; });
  scrollTo(0, y);
}

function accumuli() {
  if (!s.ratei?.length) return null;
  const f = n => n.toLocaleString('it-IT', { maximumFractionDigits: 1 }), u = s.ore ? ' ore' : '';
  return [el('h2', {}, 'Cosa hai da parte'), el('p', { className: 'tenue' }, s.ore ? 'Sono ore. Tra parentesi le giornate, contando 8 ore al giorno.' : 'Il cedolino non dice se sono ore o giorni: di solito, se superano la trentina, sono ore.'),
    s.ratei.map(x => { const r = RATEI.find(t => t.id === x.id); return el('details', {}, el('summary', {}, el('span', {}, r.nome), el('b', {}, `${f(x.saldo)}${u}${s.ore ? ` (${f(x.saldo / 8)})` : ''}`)), el('p', {}, r.spiega), el('p', {}, `Quest'anno: ${f(x.maturato)} maturate e ${f(x.goduto)} usate. Dall'anno scorso ne avevi ${f(x.residuo)}. Quelle vecchie possono avere una scadenza, o essere pagate: chiedi quando.`)); })];
}

function contratto() {
  const c = CONTRATTI[s.ccnl], sit = SITUAZIONI[situazione], art = c?.situazioni?.[situazione];
  return [el('h2', {}, 'Il tuo contratto'),
    el('p', {}, c ? `Le regole del tuo lavoro stanno nel CCNL ${c.nome}, codice ${s.ccnl}. ${c.articoli ? 'In ogni riga ti dico a che articolo guardare.' : 'Gli articoli precisi di questo contratto non li ho ancora: in ogni riga ti dico quale capitolo cercare.'}`
      : 'CCNL vuol dire contratto collettivo nazionale: il regolamento del tuo settore, che decide paga minima, ferie e straordinari. Dal 1° maggio 2026 il suo codice deve stare sul cedolino, tipo H011. Qui non l\'ho trovato: se lo conosci, sceglilo.'),
    c && s.agenzia && el('p', {}, ['V212', 'V213'].includes(s.ccnl) ? 'Questo però è il contratto dell\'agenzia. Per la paga conta quello dell\'azienda dove lavori: se lo conosci, sceglilo.' : 'È il contratto dell\'azienda dove lavori: per la paga conta questo, non quello dell\'agenzia.'),
    el('label', { className: 'campo' }, 'Contratto', el('select', { onchange: e => { s.ccnl = e.target.value || null; aggiorna(); } }, el('option', { value: '' }, 'Non lo so, o non è in elenco'), Object.entries(CONTRATTI).map(([k, x]) => el('option', { value: k, selected: k === s.ccnl }, `${x.nome}, ${k}`)))),
    el('label', { className: 'campo' }, 'La tua situazione', el('select', { onchange: e => { situazione = e.target.value; aggiorna(); } }, el('option', { value: '' }, 'Scegli, se una di queste è la tua'), Object.entries(SITUAZIONI).map(([k, x]) => el('option', { value: k, selected: k === situazione }, x.nome)))),
    sit && el('div', { className: 'nota' }, sit.testo.map(t => el('p', {}, t)), art && el('p', {}, el('b', {}, 'Nel tuo CCNL: '), `${diArticoli(art)}.`)),
    c?.paghe && el('button', { onclick: () => { mostra(paginaSimula(el, testata, piede, s.ccnl)); scrollTo(0, 0); } }, 'Simula scatti e livelli di questo contratto'),
    el('p', { className: 'tenue' }, 'Il testo completo dei contratti è gratis nell\'', el('a', { href: ARCHIVIO_CNEL, target: '_blank', rel: 'noopener noreferrer' }, 'archivio del CNEL'), '.')];
}

function spiegazione(voce) {
  const p = PERCHE[voce.id], c = CONTRATTI[s.ccnl], art = c?.articoli?.[voce.id];
  const r = (t, d) => d && [el('dt', {}, t), el('dd', {}, d)];
  return el('dl', {}, r('Cos\'è', voce.spiega), r('Perché c\'è', p.perche), r('Chi l\'ha deciso', CHI[p.chi]),
    r('Dove sta scritto', art ? `CCNL ${c.nome}, ${diArticoli(art)}.` : p.cerca ? `Nel tuo CCNL cerca il capitolo «${p.cerca}».` : null),
    r('Cosa puoi controllare', p.controlla));
}

function rigaVoce(v) {
  const voce = PER_ID[v.id], lato = v.tratt ? 'tratt' : 'comp', imp = v.tratt || v.comp;
  const cifra = el('b', { className: lato === 'comp' ? 'piu' : '' }, (lato === 'comp' ? (imp < 0 ? '−' : '+') : (imp < 0 ? '+' : '−')) + euro(Math.abs(imp)));
  if (voce) return el('details', {}, el('summary', {}, el('span', {}, voce.nome), cifra), spiegazione(voce), voce.delicata && el('p', { className: 'tenue' }, 'È una cosa personale: nella copia da condividere non compare.'));
  return el('details', {}, el('summary', {}, el('span', {}, 'Voce che non conosco'), cifra), el('div', {},
    el('p', {}, 'Il testo è rimasto coperto. Cercala sul tuo cedolino da questo importo e, se vuoi, dimmi cos\'è.'),
    el('select', { ariaLabel: 'Che voce è?', onchange: e => { v.id = e.target.value || null; aggiorna(); } }, el('option', { value: '' }, 'Scegli…'), VOCI.filter(x => x.lato === lato).map(x => el('option', { value: x.id }, x.nome)))));
}

function copertura() {
  const k = s.coperti, visti = [k.cf && (k.cf === 1 ? 'un codice fiscale' : `${k.cf} codici fiscali`), k.iban && (k.iban === 1 ? 'un IBAN' : `${k.iban} IBAN`)].filter(Boolean);
  return [el('h2', {}, 'Cosa è rimasto coperto'), el('div', { className: 'busta trama', style: 'margin-top:1rem' }, el('div', {},
    el('p', { style: 'margin-top:0' }, `Sul foglio c'erano ${k.celle} pezzi di testo. Ho tenuto voci e importi, e ho lasciato fuori gli altri ${k.celle - k.usate}${visti.length ? `, compresi ${visti.join(' e ')}` : ''}.`),
    el('p', { style: 'margin-bottom:0' }, 'Quel testo non è nascosto: non c\'è più. Se chiudi la pagina spariscono anche i numeri.'))),
    el('p', {}, 'Qualcosa non è stato letto bene? Questo rapporto dice solo quante righe ho capito: niente testi e niente importi.'),
    el('pre', {}, rapporto()), el('button', { onclick: e => copiaTesto(rapporto(), e.currentTarget) }, 'Copia il rapporto')];
}

// Per capire quali moduli non si leggono. Solo conteggi, nomi di caselle nostre e sì/no.
function rapporto() {
  const v = s.voci, c = s.campi, t = lato => v.reduce((n, x) => n + x[lato], 0);
  const torna = (lato, k) => c[k] === undefined ? 'totale non trovato' : Math.abs(t(lato) - c[k]) <= 0.05 ? 'torna' : 'non torna';
  return ['Busta Chiara 0.6', `Contratto: ${s.ccnl || 'codice non trovato'}`, `Righe lette: ${v.length}, capite: ${v.filter(x => x.id).length}`, `Mese trovato: ${s.mese ? 'sì' : 'no'}`,
    `Somma guadagnato: ${torna('comp', 'totComp')}`, `Somma trattenute: ${torna('tratt', 'totTratt')}`,
    `Caselle non trovate: ${CAMPI.filter(k => c[k.id] === undefined).map(k => k.nome).join(', ') || 'nessuna'}`].join('\n');
}

function condividi(cento) {
  const tela = disegnaCopia(cento), testo = testoCopia(cento);
  return [el('h2', {}, 'Una copia da far vedere'),
    el('p', {}, 'Un\'immagine nuova, solo con le percentuali. Niente importi, mese, azienda o voci personali.'), tela,
    el('div', { className: 'azioni due' },
      el('button', { className: 'primo', onclick: () => tela.toBlob(b => { const a = el('a', { href: URL.createObjectURL(b), download: 'busta-chiara.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }) }, 'Salva l\'immagine'),
      el('button', { onclick: e => copiaTesto(testo, e.currentTarget) }, 'Copia come testo'))];
}
inizio();
