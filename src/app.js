import esempio from '../prove/cedolini/esempio.pdf';
import { pezziDaPdf } from './pdf.js';
import { leggi } from './lettura.js';
import { controlla, euro, giroContabile, ogniCento } from './controlli.js';
import { CAMPI, MESI, PER_ID, RATEI, VOCI, giaPassato } from './voci.js';
import { A_MANO, AGENZIE, ARCHIVIO_CNEL, CONTRATTI, SITUAZIONI, diArticoli } from './contratti.js';
import { CHI, PAROLE, PERCHE } from './perche.js';
import { confronta, netto as nettoDi, perchéNo } from './confronta.js';
import { paginaConfronta } from './pagina-confronta.js';
import { paginaPartitaIva } from './pagina-partita-iva.js';
import { pizzaDelMese, serio } from './pizza.js';
import { annuncio, cucina, icona, parla, piatto, pizzaiolo } from './pizzeria.js';
import { paginaPosizione } from './pagina-posizione.js';
import { paginaConguaglio, paginaGiusto, paginaOfferte, paginaOraExtra, paginaTfr, paginaUscita } from './pagine-strumenti.js';
import { paginaSemplice } from './pagina-semplice.js';
import { paginaStipendio } from './pagina-stipendio.js';
import { paginaFirma } from './pagina-firma.js';
import { paginaPizza } from './pagina-pizza.js';
import { paginaCrea } from './pagina-crea.js';
import { paginaSuperminimo } from './pagina-superminimo.js';
import { origine as originePaga } from './pagina-origine.js';
import { comanda } from './pagina-essenziali.js';
import { scegliContratto } from './essenziali.js';
import { riposo } from './riposo.js';
import { DOMANDA_CONTRATTO, PERCHE_TIPO, passi } from './scelta-contratto.js';
import { ralDaBusta } from './stipendio.js';
import { paginaPensione, paginaTasse } from './pagina-destinazioni.js';
import { AGENZIA, CLAUSOLE, PER_LEGGE } from './clausole.js';
import { carta } from './carta.js';
import { paginaLivelli } from './pagina-livelli.js';
import { facsimile } from './pagina-facsimile.js';
import { ANNO_REGOLE } from './simula.js';
import { paginaAnno } from './pagina-anno.js';
import { paginaNovita } from './pagina-novita.js';
import { paginaSimula } from './pagina-simula.js';
import { blocco, campoBlu, el, foglio, marca, perc, peso, pizza, riga } from './pezzi.js';

const app = document.getElementById('app');
let s = null, origine = '', situazione = '', vista = 'riassunto';

const mostra = (...x) => { app.replaceChildren(...x.flat(Infinity).filter(Boolean)); };
const maiuscola = t => t[0].toUpperCase() + t.slice(1);
const barra = () => el('div', { className: 'barra' }, marca(), el('button', { onclick: () => inizio() }, 'Ricomincia'));
const attesa = t => mostra(campoBlu(el('div', { className: 'barra' }, marca()), el('div', { role: 'status' }, parla(t).nodo)));

// Il tasto Indietro del telefono torna all'inizio, invece di chiudere la pagina e perdere tutto.
const entra = () => { try { if (!history.state?.dentro) history.pushState({ dentro: true }, ''); } catch { /* senza cronologia si usa Ricomincia */ } };
addEventListener('popstate', () => { if (!history.state?.dentro) inizio(); });

async function copiaTesto(testo, b) {
  const prima = b.textContent;
  try { await navigator.clipboard.writeText(testo); b.textContent = 'Copiato'; }
  catch { b.textContent = 'Non riesco: tieni premuto sul testo per copiarlo'; }
  setTimeout(() => { b.textContent = prima; }, 2500);
}

function inizio(errore) {
  s = null;
  const file = el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, onchange: async e => { const f = [...e.target.files]; if (f.length > 1) apriTanti(f); else if (f[0]) apri(await f[0].arrayBuffer(), 'tuo'); } });
  const finto = [['netto', 75], ['contributi', 9], ['irpef', 16]].map(([id, n]) => ({ id, euro: n, su100: n }));
  mostra(
    campoBlu(el('div', { className: 'barra' }, marca()), el('div', { className: 'casa' },
      el('h1', {}, 'Chi si è mangiato la tua paga?'),
      errore && el('p', { role: 'alert' }, errore),
      pizza(finto, 'Mancano delle fette! Toccale e scopri chi te le ha rubate.', { legenda: false }),
      el('div', { className: 'azioni' }, el('label', { className: 'scegli primo grande' }, 'Apri la mia busta', file), el('button', { onclick: () => apri(esempio.slice().buffer, 'esempio') }, 'Guarda un esempio')))),
    foglio('affianca',
      blocco('Altre domande?', el('div', { className: 'sala' }, parla('Che ti porto?').nodo, el('div', { className: 'azioni domande' },
        ['crea', 'firma', 'giusto', 'offerte'].map(id => el('button', { className: 'vai', onclick: STRUMENTI[id][2] }, STRUMENTI[id][0])),
        el('button', { className: 'tutte', onclick: tutte }, 'Tutte le domande')))),
      blocco('In cucina, su 100 €', cucina(finto, 'La pizza grande è tua. Tocca il forno o le scatole.', DETTAGLI)),
      blocco('La tua busta non esce da qui', el('div', { className: 'trama' }, el('div', {},
        el('p', {}, 'La pagina ha le connessioni bloccate. Vuoi la prova? Metti la ', el('b', {}, 'modalità aereo'), ' e poi apri il file: funziona lo stesso.'),
        el('p', {}, 'Tiene solo le voci di paga che conosce, con gli importi. Nome, codice fiscale, IBAN e azienda non vengono conservati.')))),
      piede()));
}
// Gli strumenti: nome, spiegazione, cosa aprono. Servono nella pagina iniziale e dopo aver letto un cedolino.
const apriPagina = f => () => { entra(); mostraDomanda(f({ barra, piede, s, indietro: s && (() => apriRisultato()), dato: dalCedolino(), copia: copiaTesto, leggiFile })); scrollTo(0, 0); };
// Un'offerta infornata diventa una busta come le altre, ma con l'etichetta: è inventata da qui, non letta.
const inforna = (busta, tipo) => { s = busta; origine = 'offerta'; situazione = { apprendista: 'apprendista', termine: 'termine' }[tipo] || ''; apriRisultato(); };
const STRUMENTI = {
  crea: ['Crea la pizza', 'Ti hanno fatto un\'offerta? Montala e guarda che busta esce.', apriPagina(x => paginaCrea({ ...x, inforna }))],
  novita: ['Cosa cambia nel 2027?', 'E lo sconto per chi firma il primo contratto fisso.', apriPagina(x => paginaNovita({ ...x, crea: () => STRUMENTI.crea[2]() }))],
  anno: ['Tutto il mio anno', 'Apri tutte le buste insieme: un totale e una lettera sola.'],
  confronta: ['Perché il netto è cambiato?', 'Scegli due PDF insieme. Da tre in su, vedi tutto l\'anno.'],
  giusto: ['Mi pagano il giusto?', 'La tua paga e il minimo del tuo livello.', apriPagina(paginaGiusto)],
  conguaglio: ['Quanto mi torna a fine anno?', 'Se la fetta delle tasse era troppo grande, un pezzo torna.', apriPagina(paginaConguaglio)],
  mano: ['Scrivo i numeri a mano', 'Se hai solo la carta o una foto.', () => aMano()],
  facsimile: ['Com\'è fatta una busta?', 'Un fac-simile da toccare, pezzo per pezzo.', comeFatta],
  livelli: ['Cosa vuol dire il mio livello?', 'La scala del contratto, gradino per gradino.', apriPagina(paginaLivelli)],
  simula: ['Che busta mi aspetta?', 'Dal livello o dalla RAL che ti propongono.', () => simula()],
  offerte: ['Quale offerta vale di più?', 'Due pizze a confronto: ore, strada e buoni pasto.', apriPagina(paginaOfferte)],
  uscita: ['Se vado via, cosa mi spetta?', 'Preavviso, ferie, TFR e disoccupazione.', apriPagina(paginaUscita)],
  piva: ['Conviene la partita IVA?', 'Cioè: aprire la tua pizzeria.', () => piva()],
  tasse: ['Dove vanno le mie tasse?', 'La legna del forno, ciocco per ciocco.', apriPagina(paginaTasse)],
  pensione: ['Dove va la mia pensione?', 'Le pizze d\'asporto: chi le mangia oggi, e le tue.', apriPagina(paginaPensione)],
  posizione: ['Quanto prendono gli altri?', 'Le pizze di chi ha la tua età, con i dati Istat.', () => posiziona()],
  ora: ['Quanto vale un\'ora in più?', 'La mozzarella in più, tolte le tasse.', apriPagina(paginaOraExtra)],
  pizzatua: ['La pizza per te', 'Cosa hai oltre alla paga, e cosa puoi chiedere.', apriPagina(paginaPizza)],
  firma: ['Sto per firmare', 'Primo lavoro: cosa deve esserci scritto.', apriPagina(x => paginaFirma({ ...x, simula: () => simula(), livelli: STRUMENTI.livelli[2] }))],
  superminimo: ['Cos\'è il superminimo?', 'E cosa vuol dire «assorbibile».', apriPagina(paginaSuperminimo)],
  tfr: ['Quanto TFR ho?', 'La fetta che ti metti via per dopo.', apriPagina(paginaTfr)],
};
const DETTAGLI = { irpef: ['Dove vanno, voce per voce', STRUMENTI.tasse[2]], contributi: ['Dove vanno e quanto valgono', STRUMENTI.pensione[2]] };
// Tutte le domande, in fila: solo la domanda, niente da aprire.
function tutte() {
  entra();
  const file = el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true, className: 'nascosto', ariaLabel: 'Scegli i PDF', onchange: e => { if (e.target.files.length) apriTanti([...e.target.files]); } });
  const gruppo = (titolo, ids) => blocco(titolo, el('div', { className: 'elenco' }, ids.map(id => el('button', { className: 'vai', onclick: STRUMENTI[id][2] || (() => file.click()) }, STRUMENTI[id][0]))));
  mostra(campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, 'Tutte le domande'))), foglio('stretto', file,
    gruppo('La mia busta', ['anno', 'novita', 'pizzatua', 'facsimile', 'livelli', 'superminimo', 'giusto', 'confronta', 'conguaglio', 'ora', 'mano']), gruppo('Cambio lavoro', ['crea', 'firma', 'simula', 'offerte', 'uscita', 'piva']), gruppo('Dove vanno i soldi', ['tasse', 'pensione', 'tfr', 'posizione']), piede()));
  scrollTo(0, 0);
}
const voci = (ids, scegliFile) => el('div', { className: 'elenco' }, ids.map(id => { const [n, sotto, fa] = STRUMENTI[id]; return el('button', { className: 'vai', onclick: fa || scegliFile }, el('span', {}, n, el('small', {}, sotto))); }));
const aBusta = () => { apriRisultato(); vaiA('righe'); };
const daFac = pagina => () => { mostraDomanda(pagina({ barra, piede, s, copia: copiaTesto, indietro: aBusta })); scrollTo(0, 0); };
async function comeFatta() { if (!s) await apri(esempio.slice().buffer, 'esempio'); if (s) aBusta(); }
const stipendio = () => { entra(); mostraDomanda(paginaStipendio({ barra, piede, s, simula, indietro: () => apriRisultato(), livelli: daFac(paginaLivelli) })); scrollTo(0, 0); };
async function leggiFile(file) {
  const letti = [];
  for (const f of file) { try { letti.push(leggi(await pezziDaPdf(new Uint8Array(await f.arrayBuffer())))); } catch { /* un file che non si apre non ferma gli altri */ } }
  return letti;
}
const simula = () => { entra(); mostraDomanda(paginaSimula(barra, piede, s?.ccnl, posiziona, piva, s?.livello)); scrollTo(0, 0); };
const posiziona = dato => { entra(); mostraDomanda(paginaPosizione(barra, piede, dato?.ral ? dato : dalCedolino())); scrollTo(0, 0); };
const piva = dato => { entra(); mostraDomanda(paginaPartitaIva(barra, piede, dato?.ral ? dato : dalCedolino())); scrollTo(0, 0); };
// Gli altri strumenti partono dalla stessa stima.
function dalCedolino() {
  const r = ralDaBusta(s);
  return r && r.modo !== 'lordo' ? { ral: r.ral, mensilita: r.mensilita, apprendista: s.qualifica === 'apprendista', nota: 'Stimato dalla tua busta. Correggilo se non torna.' } : null;
}
const piede = () => el('p', { className: 'tenue' }, `Prototipo, regole ${ANNO_REGOLE}. Aiuta a capire, non sostituisce un consulente o un CAF. `, el('a', { href: 'https://github.com/Devengreys25/busta-chiara', target: '_blank', rel: 'noopener noreferrer' }, 'Il codice è pubblico'), '.');

async function apri(dati, da) {
  attesa('In forno. Leggo la tua busta…');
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
  if (!s.voci.length && !Object.keys(s.campi).length) return aMano('Ho aperto il PDF, ma non riconosco questa impaginazione. Copia qui i numeri: li trovi quasi tutti in fondo al foglio.');
  apriRisultato();
}

// Più file insieme: si scartano i fogli vuoti delle agenzie e si confrontano gli ultimi due mesi.
async function apriTanti(file, gia = []) {
  attesa('In forno. Leggo le tue buste…');
  const letti = [...gia, ...(await leggiFile(file)).filter(x => Number.isFinite(nettoDi(x)))];
  // Il codice del contratto può mancare in qualche mese: si prende dagli altri, ma solo se tutti dicono lo stesso e il livello stampato esiste in quel contratto
  const codici = [...new Set(letti.map(x => x.ccnl).filter(k => CONTRATTI[k]?.paghe))];
  if (codici.length === 1) for (const x of letti) if (!CONTRATTI[x.ccnl]?.paghe && x.livelloPer?.[codici[0]]) { x.agenzia ||= letti.some(y => y.agenzia); scegliContratto(x, codici[0]); }
  const mesi = letti.filter((x, i) => x.mese && letti.findIndex(y => y.mese === x.mese && y.anno === x.anno) === i).sort((p, q) => p.anno - q.anno || p.mese - q.mese);
  origine = 'tuo';
  if (mesi.length > 1 && !perchéNo(...mesi.slice(-2))) { if (mesi.length > 2) mostraAnno(mesi); else mostraConfronto(mesi); return; }
  if (gia[0]) { s = gia[0]; apriRisultato('Non sono riuscito a confrontarli: mi serve il cedolino con il netto di un altro mese.'); return; }
  if (letti[0]) { s = letti[0]; situazione = s.agenzia ? 'agenzia' : ''; apriRisultato('Ho trovato un solo mese con un netto, quindi ti mostro quello.'); return; }
  inizio('In questi file non trovo un cedolino con il netto. Prova ad aprirne uno alla volta.');
}
// Da tre mesi in su: prima il quadro intero, poi da lì il confronto e il singolo mese.
function mostraAnno(mesi) {
  s = mesi.at(-1);
  mostra(paginaAnno({ barra, piede, copia: copiaTesto, mesi, dettaglio: x => { s = x; situazione = s.agenzia ? 'agenzia' : ''; apriRisultato(); }, confronto: mostraConfronto, conguaglio: m => apriPagina(x => paginaConguaglio({ ...x, mesi: m }))() }));
  scrollTo(0, 0);
}
function mostraConfronto(mesi) {
  mostra(paginaConfronta(barra, piede, confronta(...mesi.slice(-2)), mesi, x => { s = x; situazione = s.agenzia ? 'agenzia' : ''; apriRisultato(); }));
  scrollTo(0, 0);
}

function aMano(avviso) {
  s = { ccnl: null, livello: null, mese: null, anno: ANNO_REGOLE, mensile: null, ore: false, voci: [], campi: {}, coperti: null, ratei: [] }; origine = 'mano'; entra();
  mostra(campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, 'Scrivi quello che trovi'), el('p', { className: 'frase' }, 'Bastano i primi tre numeri. Con gli altri controllo anche contributi e tasse.'))), foglio('stretto', avviso && el('p', { role: 'alert' }, avviso), modulo(), piede()));
  scrollTo(0, 0);
}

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
    apriRisultato();
  } }, el('div', { className: 'coppia' }, mese, anno), righe(campi.slice(0, 3)), righe(aMano), righe(campi.slice(3)), avviso, el('button', { className: 'primo', type: 'submit' }, 'Aggiorna i conti'));
}

const VISTE = [['riassunto', 'Riassunto'], ['righe', 'La busta'], ['controlli', 'Controlli'], ['contratto', 'Contratto'], ['domande', 'Domande']];
// La barra in basso. Resta anche dentro le domande: così si torna alla busta senza ricominciare.
function barraViste(attiva, daChiedere = controlla(s).filter(e => e.stato === 'chiedi').length) {
  return el('nav', { className: 'viste', ariaLabel: 'Parti del cedolino' }, VISTE.filter(([id]) => id !== 'controlli' || origine !== 'offerta').map(([id, nome]) => { const b = el('button', { onclick: () => vaiA(id) }, icona(id), nome, id === 'controlli' && daChiedere > 0 && el('em', { ariaLabel: `${daChiedere} da chiedere` }, String(daChiedere))); b.dataset.va = id; if (id === attiva) b.setAttribute('aria-current', 'page'); return b; }));
}
const mostraDomanda = pagina => mostra(s && barraViste('domande'), pagina);
function apriRisultato(avviso) { vista = 'riassunto'; entra(); risultato(avviso); scrollTo(0, 0); }
function vaiA(id) {
  vista = id;
  if (!app.querySelector('[data-vista]')) { risultato(); scrollTo(0, 0); return; }
  for (const x of app.querySelectorAll('[data-vista]')) x.hidden = x.dataset.vista !== id;
  for (const b of app.querySelectorAll('.viste button')) b.dataset.va === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  scrollTo(0, 0);
}

function risultato(avviso) {
  const c = s.campi, parti = ogniCento(s), giro = giroContabile(s);
  let esiti = controlla(s);
  if (origine === 'offerta') esiti = []; // i numeri li ho fatti io: controllarli non direbbe niente
  if (origine === 'mano') esiti = esiti.filter(x => !/^somma(Comp|Tratt)$/.test(x.id));
  const x = { avviso, parti, netto: c.netto ?? (c.totComp - c.totTratt), tot: (c.totComp ?? s.voci.reduce((t, v) => t + v.comp, 0)) - giro, giro,
    chiedi: esiti.filter(e => e.stato === 'chiedi'), ok: esiti.filter(e => e.stato === 'ok'), boh: esiti.filter(e => e.stato === 'boh') };
  const nav = barraViste(vista, x.chiedi.length);
  const parte = (id, ...y) => { const e = el('div', { hidden: vista !== id }, y); e.dataset.vista = id; return e; };
  mostra(nav, parte('riassunto', vistaRiassunto(x)), parte('righe', vistaRighe(x)), parte('controlli', vistaControlli(x)), parte('contratto', vistaContratto(x)), parte('domande', vistaDomande()));
}
const testa = (titolo, frase) => campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, titolo), frase && el('p', { className: 'frase' }, frase)));

const ignote0 = parti => (parti?.find(p => p.id === 'ignote')?.euro || 0) > 0;
function vistaRiassunto({ avviso, parti, netto, tot, chiedi, ok }) {
  const ral = ralDaBusta(s), tipo = !['mano', 'offerta'].includes(origine) && !ignote0(parti) ? pizzaDelMese(s.voci) : null, mese = s.mese ? MESI[s.mese - 1] : '', c = Number.isFinite(netto), ignote = parti?.find(p => p.id === 'ignote')?.euro || 0;
  return [campoBlu(barra(), el('div', { className: 'intro due-colonne' },
    el('div', { className: 'intro', style: 'padding-top:0' },
      origine === 'esempio' && el('p', { className: 'tenue' }, 'Esempio: persona, azienda e numeri sono inventati.'),
      origine === 'offerta' && el('p', { className: 'tenue' }, 'Busta immaginata dalla tua offerta: numeri stimati, non è un documento.'),
      avviso && el('p', { role: 'alert' }, avviso),
      el('h1', {}, el('span', { className: 'prima' }, origine === 'offerta' ? 'Ogni mese ti arriverebbero circa' : c ? `${mese ? `${/^[ao]/.test(mese) ? 'Ad' : 'A'} ${mese}` : 'Questo mese'} ${giaPassato(s) ? 'ti sono arrivati' : 'ti arrivano'} netti` : 'Il netto'), el('span', { className: 'importo' }, c ? euro(netto) : 'non trovato')),
      parti && el('p', { className: 'frase' }, 'Il lordo, cioè la paga prima di contributi e tasse, ' + (giaPassato(s) ? 'era ' : 'è '), el('b', {}, euro(tot)), `. ${c ? `La differenza, ${euro(Math.max(0, tot - netto))}, non è sparita: ecco chi se l'è mangiata.` : ''}`),),
    parti && pizza(parti, tipo ? [el('b', {}, `Questo mese: ${tipo.nome}.`), ` ${tipo.perche} Tocca una fetta e ti dico chi l'ha presa.`] : 'Ogni fetta è una parte di quello che hai guadagnato. Toccala per sapere chi l\'ha presa.', { netto: c ? netto : undefined }))),
  foglio('riassunto',
    s.dedotti?.length > 0 && el('p', { role: 'alert' }, `${s.dedotti.length > 1 ? 'Alcuni totali li ho ricavati' : 'Un totale l\'ho ricavato'} dai conti, perché sul foglio non ${s.dedotti.length > 1 ? 'li' : 'lo'} trovo scritto. Controlla che il netto sia quello del tuo cedolino.`),
    ignote > 0 && origine !== 'mano' && el('p', { role: 'alert' }, `Ho letto solo una parte del cedolino: non so dirti cosa sono ${euro(ignote)} di trattenute. Il netto e i totali restano validi.`),
    el('div', { className: 'piatti' },
      origine === 'offerta' && annuncio({ tono: 'tua', titolo: 'Cambia la pizza', sotto: 'Torna agli ingredienti: ci sono ancora tutti.', fa: STRUMENTI.crea[2] }),
      chiedi.length ? annuncio({ tono: 'chiede', titolo: chiedi.length === 1 ? 'C\'è una cosa da chiedere' : `Ci sono ${chiedi.length} cose da chiedere`, sotto: chiedi.length === 1 ? 'Te l\'ho già scritta: copia e manda.' : 'Te le ho già scritte: copia e manda.', fa: () => vaiA('controlli') })
        : ok.length > 0 && annuncio({ tono: 'torna', titolo: 'I conti tornano!', sotto: `Ho fatto ${ok.length} controlli. Guardali.`, fa: () => vaiA('controlli') }),
      ral && piatto({ id: 'ral', titolo: `${(Math.round(ral.ral / 100) * 100).toLocaleString('it-IT', { useGrouping: 'always' })} €`, sotto: 'La tua RAL. Quanto salirà?', fa: stipendio }),
      origine !== 'mano' && s.voci.length > 0 && piatto({ id: 'pezzi', titolo: 'Smontala', sotto: 'Tocca ogni pezzo della busta.', fa: () => vaiA('righe') }),
      parti && c && origine !== 'offerta' && piatto({ id: 'semplice', titolo: 'Rifammela facile', sotto: 'Un foglio chiaro, in PDF.', fa: () => { mostra(paginaSemplice(barra, piede, s, origine === 'mano', () => apriRisultato())); scrollTo(0, 0); } }),
      s.mese && c && origine === 'tuo' && piatto({ id: 'mesi', titolo: 'Cos\'è cambiato?', sotto: 'Confronta un altro mese.', file: f => apriTanti(f, [s]) })),
    origine !== 'offerta' && comanda(s, aggiorna, { chiusa: origine === 'esempio' }),
    s.fuori?.length > 0 && blocco('In più, fuori dal netto', el('div', { className: 'righe' }, s.fuori.map(v => riga(PER_ID[v.id].nome, el('b', {}, euro(v.comp)), v.giorni > 0 && v.base > 0 && el('p', {}, el('b', {}, `${v.giorni.toLocaleString('it-IT')} da ${euro(v.base)} l'uno.`)), el('p', {}, v.id === 'mensa' ? 'Li ricevi a parte, di solito su una tessera o un\'app: per questo non sono nel bonifico. Controlla che ci siano tutti.' : PER_ID[v.id].spiega)))), el('p', { className: 'tenue' }, 'Sono scritti sulla busta, ma non arrivano sul conto con lo stipendio.')),
    parti && c && !ignote && !serio(s.voci) && blocco('In cucina, su 100 €', cucina(parti, 'La pizza grande è tua. Ogni altro oggetto è un euro su 100: toccali.', DETTAGLI)),
    accumuli(), s.coperti && copertura(), piede())];
}

// Le domande che partono da questa busta: sei illustrate, le altre in elenco.
const PRIMA = [['piva', 'Metterti in proprio, numeri alla mano.'], ['offerte', 'Due lavori a confronto, strada compresa.'], ['giusto', 'La tua paga e il minimo del contratto.'], ['conguaglio', 'Le tasse di troppo tornano.'], ['ora', 'Lo straordinario, tolte le tasse.'], ['uscita', 'Ferie, TFR e preavviso.']];
function vistaDomande() {
  return [testa('Cosa vuoi sapere?', 'Uso i numeri della tua busta, così non li riscrivi.'), foglio('stretto',
    el('button', { className: 'annuncio tua', onclick: STRUMENTI.pizzatua[2] }, pizzaiolo(), el('span', {}, el('b', {}, 'La pizza per te'), el('small', {}, 'Cosa hai oltre alla paga, e cosa puoi chiedere.'))),
    el('div', { className: 'piatti chieste' }, PRIMA.map(([id, sotto]) => piatto({ id, titolo: STRUMENTI[id][0], sotto, fa: STRUMENTI[id][2] }))),
    blocco('E poi', voci(['crea', 'firma', 'livelli', 'superminimo', 'simula', 'posizione', 'tasse', 'pensione', 'tfr'])), piede())];
}

function vistaRighe() {
  return [testa('La tua busta', origine === 'offerta' ? 'Come potrebbe essere con questa offerta. Tocca quello che non capisci.' : origine === 'esempio' ? 'È un esempio, con numeri inventati. Tocca quello che non capisci.' : 'Un fac-simile con i tuoi numeri: tienilo accanto a quella vera e tocca quello che non capisci.'),
    foglio('largo', facsimile({ s, spiega: spiegazione, scegliVoce, apri: { livelli: daFac(paginaLivelli), pensione: daFac(paginaPensione), tasse: daFac(paginaTasse), superminimo: daFac(paginaSuperminimo), stipendio } }),
      blocco('Parole date per scontate', el('div', { className: 'righe parole' }, PAROLE.map(([p, t]) => riga(p, null, el('p', {}, t))))), piede())];
}

const fonte = x => x.fonte && el('p', { className: 'tenue' }, 'Regola: ', x.fonte.url ? el('a', { href: x.fonte.url, target: '_blank', rel: 'noopener noreferrer' }, x.fonte.nome) : x.fonte.nome);
// Gli argomenti dei controlli: un timbro per argomento, i singoli controlli stanno dentro.
const TEMI = [[/^(?:somma[CT]|netto)/, 'Le somme', 'Ho risommato tutte le righe.'], [/^rateo/, 'Ferie e permessi', 'Il contatore è giusto.'], [/^mensilita/, 'Mensilità in più', 'Valgono come un mese normale.'], [/^ivs/, 'La pensione', 'La percentuale tolta è giusta.'], [/./, 'Le tasse', 'Scaglioni e sconti sono giusti.']];
function vistaControlli({ chiedi, ok, boh }) {
  const temi = TEMI.map(([re, nome, frase], i) => ({ nome, frase, lista: ok.filter(e => TEMI.findIndex(t => t[0].test(e.id)) === i), tutti: [...ok, ...chiedi].filter(e => TEMI.findIndex(t => t[0].test(e.id)) === i).length })).filter(t => t.lista.length);
  const timbro = t => el('details', { className: 'bollo' + (t.lista.length < t.tutti ? ' quasi' : '') }, el('summary', {}, el('i', { ariaHidden: 'true' }, '✓'), el('span', {}, el('b', {}, t.nome), el('small', {}, t.lista.length < t.tutti ? `${t.lista.length} su ${t.tutti} tornano. Il resto è da chiedere.` : t.frase))), t.lista.map(e => el('div', {}, el('b', {}, e.titolo), el('p', {}, e.testo), fonte(e))));
  const n = ok.length + chiedi.length, lui = parla(!n ? 'Con questi numeri non riesco a controllare niente. Aggiungine qualcuno qui sotto.' : chiedi.length ? `Ho controllato ${n} cose: ${ok.length} ${ok.length === 1 ? 'torna' : 'tornano'}. Una differenza non è per forza un errore, per questo c'è una domanda e non un'accusa.` : `Ho controllato ${n} cose e tornano tutte.`);
  return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, chiedi.length ? (chiedi.length === 1 ? 'Una cosa da chiedere' : `${chiedi.length} cose da chiedere`) : 'I conti tornano?'), lui.nodo)),
    foglio('largo',
      chiedi.length > 0 && el('div', { className: 'domandine' }, chiedi.map(x => el('div', { className: 'chiedi' }, el('h3', {}, x.titolo), el('p', {}, x.testo), el('blockquote', {}, x.domanda), el('button', { onclick: e => copiaTesto(x.domanda, e.currentTarget) }, 'Copia la domanda'), fonte(x)))),
      ok.length > 0 && blocco(`${ok.length === 1 ? 'Una cosa torna' : `${ok.length} cose tornano`}`, el('div', { className: 'timbri' }, temi.map(timbro))),
      blocco('E il resto?', el('div', { className: 'righe' }, boh.length > 0 && riga(boh.length === 1 ? 'Una cosa che da qui non si può sapere' : `${boh.length} cose che da qui non si possono sapere`, null, el('div', { className: 'boh' }, boh.map(e => el('div', {}, el('b', {}, e.titolo), el('p', {}, e.testo), fonte(e))))), riga('Ho letto male un numero? Correggilo', null, modulo()))), piede())];
}

// Chi ha deciso il contratto: tre passi, la domanda pronta, e perché quel tipo se è a termine, apprendista o altro.
function percheQuesto(c, agenzia, soloAgenzia) {
  return el('details', { className: 'altro perche' }, el('summary', {}, el('span', {}, 'Perché ho proprio questo?', el('small', {}, 'Chi l\'ha deciso, e cosa dipende da te.'))), el('div', { className: 'blocco' },
    el('ol', { className: 'tre-passi' }, passi({ ccnl: s.ccnl, nome: c.nome, agenzia, soloAgenzia }).map(([t, x]) => el('li', {}, el('div', {}, el('b', {}, t), el('p', {}, x))))),
    PERCHE_TIPO[situazione] && el('div', { className: 'nota' }, el('p', {}, el('b', {}, `Perché ${SITUAZIONI[situazione].nome.toLowerCase()}? `), PERCHE_TIPO[situazione])),
    !agenzia && [el('p', {}, el('b', {}, 'E se mi sembra quello sbagliato? '), 'Di regola non puoi pretenderne un altro. Se però la paga è molto più bassa di quella del settore, un giudice può usare l\'altro contratto come riferimento. Prima chiedi, poi eventualmente parlane con un sindacato.'),
      el('div', { className: 'nota pronta' }, el('blockquote', {}, DOMANDA_CONTRATTO), el('button', { onclick: e => copiaTesto(DOMANDA_CONTRATTO, e.currentTarget) }, 'Copia la domanda'))]));
}
function vistaContratto() {
  const c = CONTRATTI[s.ccnl], sit = SITUAZIONI[situazione], art = c?.situazioni?.[situazione], soloAgenzia = AGENZIE.includes(s.ccnl), agenzia = s.agenzia || soloAgenzia || situazione === 'agenzia';
  const letto = CLAUSOLE[s.ccnl]?.(s.livello), scelte = el('details', { className: 'altro', open: !c }, el('summary', {}, el('span', {}, c ? 'Non è il tuo? Cambia contratto' : 'Scegli il tuo contratto', el('small', {}, 'O dimmi se sei apprendista, part-time, a termine.'))), el('div', { className: 'blocco' },
    el('label', { className: 'campo' }, 'Contratto', el('select', { onchange: e => { scegliContratto(s, e.target.value); aggiorna(); } }, el('option', { value: '' }, 'Non lo so, o non è in elenco'), Object.entries(CONTRATTI).filter(([k]) => k !== A_MANO).sort((a, b) => a[1].nome.localeCompare(b[1].nome)).map(([k, x]) => el('option', { value: k, selected: k === s.ccnl }, `${x.nome}, ${k}`)))),
    el('label', { className: 'campo' }, 'La tua situazione', el('select', { onchange: e => { situazione = e.target.value; aggiorna(); } }, el('option', { value: '' }, 'Scegli, se una di queste è la tua'), Object.entries(SITUAZIONI).map(([k, x]) => el('option', { value: k, selected: k === situazione }, x.nome))))));
  const lui = parla(soloAgenzia ? 'Questo è il contratto dell\'agenzia. Per paga e ferie conta quello dell\'azienda dove lavori: se lo conosci, sceglilo.' : c ? `Codice ${s.ccnl}${s.daNome ? ': l\'ho capito dal nome sulla busta, controlla che sia il tuo' : ''}. ${letto ? 'Ho raccolto le cose principali nella carta qui sotto.' : 'Decide paga minima, ferie e straordinari.'}` : 'È il CCNL, il regolamento del tuo settore. Sulla busta non trovo il codice, tipo H011: se lo conosci, sceglilo.');
  return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, c ? c.nome : 'Il tuo contratto'), lui.nodo)),
    foglio('largo', el('div', { className: 'righe-scelte' }, c && percheQuesto(c, agenzia, soloAgenzia), scelte),
      sit && el('div', { className: 'righe' }, riga(`${sit.nome}: cosa cambia`, null, sit.testo.map(t => el('p', {}, t)), art && el('p', {}, el('b', {}, 'Nel tuo CCNL: '), `${diArticoli(art)}.`))),
      carta({ titolo: letto ? 'Cosa ti spetta' : 'Cosa ti spetta per legge', sotto: letto ? c.nome : 'Il tuo contratto può darti di più', schede: letto || PER_LEGGE, inizio: letto ? 'Che ti porto? Scegli un capitolo, poi tocca una riga.' : 'Questo contratto non l\'ho ancora letto tutto. Intanto, questo vale per tutti.',
        agenzia: agenzia && { schede: AGENZIA, piede: el('p', { className: 'nota-carta' }, 'Li dà Ebitemp, l\'ente del settore. Importi 2026, lordi: ', el('a', { href: 'https://ebitemp.it/', target: '_blank', rel: 'noopener noreferrer' }, 'controlla le condizioni sul sito'), '.') } }),
      letto && el('p', { className: 'tenue' }, `Sono riassunti, e il tuo contratto aziendale può dare di più. Prima di decidere qualcosa leggi l'articolo.${agenzia ? ' Con un\'agenzia prova, preavviso e malattia possono seguire il contratto dell\'agenzia: chiedi quale vale.' : ''}`),
      el('a', { className: 'vai testo-cnel', href: ARCHIVIO_CNEL, target: '_blank', rel: 'noopener noreferrer' }, el('span', {}, 'Leggi il contratto intero', el('small', {}, `Gratis, nell'archivio del CNEL.${c ? ` Cerca ${s.ccnl}.` : ''}`))),
      s.scritto && blocco('Da dove viene la tua paga', originePaga(s, copiaTesto)),
      blocco('E la paga?', el('div', { className: 'piatti chieste' }, [['livelli', 'La scala, gradino per gradino.'], ['giusto', 'Il minimo e quello che prendi.'], ['superminimo', 'E perché un aumento può non sentirsi.'], ['simula', 'Fra un anno, o con un altro livello.']].map(([id, sotto]) => piatto({ id, titolo: STRUMENTI[id][0], sotto, fa: STRUMENTI[id][2] })))),
      piede())];
}

const accumuli = () => s.ratei?.length > 0 && blocco(s.ratei.every(x => x.saldo <= 0) ? 'Ferie e permessi' : 'Hai da parte', riposo(s));

const scegliVoce = v => { const lato = v.tratt ? 'tratt' : 'comp'; return el('select', { ariaLabel: 'Che voce è?', onchange: e => { v.id = e.target.value || null; aggiorna(); } }, el('option', { value: '' }, 'Scegli…'), VOCI.filter(x => x.lato === lato).map(x => el('option', { value: x.id }, x.nome))); };

function copertura() {
  const k = s.coperti, visti = [k.cf && (k.cf === 1 ? 'un codice fiscale' : `${k.cf} codici fiscali`), k.iban && (k.iban === 1 ? 'un IBAN' : `${k.iban} IBAN`)].filter(Boolean);
  return blocco('Cosa non ho tenuto', el('div', { className: 'trama' }, el('div', {},
    el('p', {}, `Sul foglio c'erano ${k.celle} pezzi di testo. ${k.celle - k.usate} li ho lasciati fuori${visti.length ? `, compresi ${visti.join(' e ')}` : ''}.`),
    el('p', {}, 'Non sono nascosti: non ci sono più. Se chiudi la pagina spariscono anche i numeri.'))),
    el('div', { className: 'righe' }, riga('Qualcosa non è stato letto bene?', null, el('p', {}, 'Mandaci questo rapporto. Dice solo quante righe ho capito: niente testi e niente importi.'), el('pre', {}, rapporto()), el('button', { onclick: e => copiaTesto(rapporto(), e.currentTarget) }, 'Copia il rapporto'))));
}

// Ridisegna la pagina senza perdere il punto in cui si era, né le righe aperte.
function aggiorna() {
  const y = scrollY, aperte = [...document.querySelectorAll('details')].map(d => d.open);
  risultato();
  document.querySelectorAll('details').forEach((d, i) => { d.open = !!aperte[i]; });
  scrollTo(0, y);
}

function spiegazione(voce) {
  const p = PERCHE[voce.id], c = CONTRATTI[s.ccnl], art = c?.articoli?.[voce.id];
  const r = (t, d) => d && [el('dt', {}, t), el('dd', {}, d)];
  return el('dl', {}, r('Cos\'è', voce.spiega), r('Perché c\'è', p.perche), r('Chi l\'ha deciso', CHI[p.chi]),
    r('Dove sta scritto', art ? `CCNL ${c.nome}, ${diArticoli(art)}.` : p.cerca ? `Nel tuo CCNL cerca il capitolo «${p.cerca}».` : null),
    r('Cosa puoi controllare', p.controlla));
}

// Per capire quali moduli non si leggono. Solo conteggi, nomi di caselle nostre e sì/no.
function rapporto() {
  const v = s.voci, c = s.campi, t = lato => v.reduce((n, x) => n + x[lato], 0);
  const torna = (lato, k) => c[k] === undefined ? 'totale non trovato' : Math.abs(t(lato) - c[k]) <= 0.05 ? 'torna' : 'non torna';
  return ['Busta Chiara 0.41', `Contratto: ${s.ccnl || 'codice non trovato'}`, `Righe lette: ${v.length}, capite: ${v.filter(x => x.id).length}`, `Mese trovato: ${s.mese ? 'sì' : 'no'}`,
    `Somma guadagnato: ${torna('comp', 'totComp')}`, `Somma trattenute: ${torna('tratt', 'totTratt')}`,
    `Caselle non trovate: ${CAMPI.filter(k => c[k.id] === undefined).map(k => k.nome).join(', ') || 'nessuna'}`].join('\n');
}

// il carattere serve anche al foglio semplice: si aspetta che sia pronto
(document.fonts?.load('800 20px Gabarito') ?? Promise.resolve()).catch(() => {}).then(() => inizio());
