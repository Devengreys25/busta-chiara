// Dal PDF ai numeri. Entra testo con la sua posizione, esce SOLO: id di voci note, importi, mese e anno.
// Nessuna stringa del documento lascia questo file: lo prova prove/censura.test.js.
import { AGENZIE, CONTRATTI } from './contratti.js';
import { daNome } from './nomi-contratti.js';
import { tabellaRatei } from './ratei.js';
import { CAMPI, MESI, MINORI, PER_ID, RATEI, campoLargo, canone, norma, riconosci, riconosciLargo } from './voci.js';

const IMPORTO = /^-?(?:\d{1,3}(?:\.\d{3})+|\d{1,6}),\d{2,5}-?$/;
const pulisci = t => t.replace(/[€%\s]/g, '').replace(/^\*+/, '');
const eImporto = t => IMPORTO.test(pulisci(t));
// nei contatori delle ferie c'è chi scrive «17.4166»
const eNumero = t => eImporto(t) || /^-?\d{1,3}\.\d{2,5}$/.test(t);
export function numero(t) {
  const p = pulisci(t), n = parseFloat(p.replace(/-/g, '').replace(/\./g, '').replace(',', '.'));
  return p.includes('-') ? -n : n;
}

export function inRighe(pezzi, tolleranza = 3) {
  const righe = [];
  // pdf.js a volte unisce già testo e importo («H 100,000»): qui si separano, in proporzione alle lettere
  const divisi = pezzi.flatMap(p => {
    const m = p.t.match(/^(.*\S)(\s+)(\S+)$/);
    if (!m || !eImporto(m[3])) return [p];
    const w = p.w / p.t.length;
    return [{ ...p, t: m[1], w: w * m[1].length }, { ...p, t: m[3], x: p.x + p.w - w * m[3].length, w: w * m[3].length }];
  });
  for (const p of divisi.filter(p => p.t.trim()).sort((a, b) => a.pag - b.pag || b.y - a.y || a.x - b.x)) {
    const r = righe.at(-1);
    if (r && r.pag === p.pag && Math.abs(r.y - p.y) < tolleranza) r.pezzi.push(p);
    else righe.push({ pag: p.pag, y: p.y, pezzi: [p] });
  }
  for (const r of righe) {
    r.celle = [];
    for (const p of r.pezzi.sort((a, b) => a.x - b.x)) {
      const c = r.celle.at(-1);
      // un importo comincia sempre una cella nuova: «H 100,000» sono un'unità e un numero, due numeri vicini sono due colonne
      if (c && p.x - c.x1 < p.h * 0.7 && !eImporto(p.t)) { c.t += (p.x - c.x1 > p.h * 0.12 ? ' ' : '') + p.t; c.x1 = p.x + p.w; }
      else r.celle.push({ t: p.t.trim(), x0: p.x, x1: p.x + p.w });
    }
  }
  return righe;
}

const COLONNE = [
  ['comp', /^(?:importo |importi )?(?:competenze|spettanze|accrediti|avere|a credito|dare al dipendente)(?: lorde| del mese| in euro| euro| spettanti)?$/], ['tratt', /^(?:importo |importi )?(?:trattenute|ritenute|addebiti|a debito|trattenute e ritenute|ritenute e trattenute)(?: del mese| in euro| euro| operate)?$/],
  ['base', /^(?:base|imponibil[ei]|dato base|importo base|importo unitario|(?:anno )?impon rata|valore unit(?:ario)?|paga oraria|tariffa|valore|imp unitario|prezzo)$/], ['aliq', /^(?:aliquot[ae]|aliq|perc|percentuale|aliquota applicata|perc le)$/],
  ['qta', /^(?:quantita|qta|q ta|ore|ore gg|ore giorni|giorni|riferimento|rif|n ore|num|ore o giorni|numero)$/], ['importo', /^importo$/], ['niente', /^(?:unita(?: di)?(?: misura)?|u m|totale contributi|figurativ[ei]|importi figurati)$/],
  ['desc', /^(?:(?:voce )?descrizione(?: voce| contributo)?|voce|voci|voci variabili(?: del mese)?|contributo|codice|causale|elementi|codice voce|descrizione (?:dei )?codici|dettaglio)$/],
];
// Titoli di altri riquadri: lì la tabella delle voci è finita.
const FINE_TABELLA = /^(?:causale(?: presenze(?: assenze)?)?|presenze|conguaglio|progressivi|ratei|t f r|tfr|comunicazioni|assegno nucleo familiare|retribuzione utile t ?f ?r)$/;
// Da qui in giù i totali sono dell'anno, non del mese.
const ANNUALE = /^(?:progressivi|progressivi annui|conguaglio|dati annuali|totali annui)$/;
const TOTALI = ['totComp', 'totTratt', 'netto'];
const UNITA = /^(?:giorni|ore|gg|hh|h|mese|mesi|nr|n|km)$/;

// «* * F02010 IRPEF lorda» → «IRPEF lorda»
// Il livello esce solo se è uno di quelli della tabella del contratto riconosciuto; la qualifica solo se è una di queste.
const LAVORI = [['impiegato', /^(?:qualifica )?(?:impiegat[oaie]|quadr[oi])$/], ['operaio', /^(?:qualifica )?operai[oae]?$/], ['apprendista', /^(?:qualifica )?apprendist[aie]$/]];
const ROMANI = { i: '1', ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8' };
const chiaveLivello = t => { const n = norma(t).replace(/\b(?:livello|liv|categoria|cat)\b/g, '').replace(/\bsuper\b/g, 's').replace(/\bjunior\b/g, 'j').replace(/\bquadro\b/g, 'q').trim(); return (ROMANI[n] || n).replace(/ /g, ''); };
function livelloNoto(ccnl, visti) {
  const p = CONTRATTI[ccnl]?.paghe; if (!p) return null;
  const trovati = new Set(visti.map(t => p.ordine.find(l => chiaveLivello(l) === chiaveLivello(t))).filter(Boolean));
  return trovati.size === 1 ? [...trovati][0] : null;
}
const senzaCodice = t => t.replace(/^[*\s]+/, '').replace(/^[A-Z]{0,3}\d{3,6} +(?=\D)/, '');

// Quanto due pezzi devono essere alla stessa altezza dipende dal modulo: si prova, e vince la lettura in cui i conti tornano.
// «C O M P E T E N Z E» → «competenze»; «------ Imponibili» → «imponibili», e la colonna comincia dove comincia la parola
const titolo = t => { const n = norma(t); return /^(?:[a-z] ){4,}[a-z]$/.test(n) ? n.replace(/ /g, '') : n; };
const senzaTratti = c => { const m = c.t.match(/-{4,}\s*(\S.*)$/); return m ? { ...c, t: m[1], x0: c.x1 - (c.x1 - c.x0) * m[1].length / c.t.length } : c; };

// «1,234.56»: alcuni programmi stranieri scambiano punto e virgola. Si girano solo se nel foglio non c'è un solo importo all'italiana.
const STRANIERO = /^-?(?:\d{1,3}(?:,\d{3})+|\d{1,6})\.\d{2}-?$/;
function allItaliana(pezzi) {
  const parole = pezzi.flatMap(p => p.t.split(/\s+/));
  if (parole.some(eImporto) || parole.filter(t => STRANIERO.test(pulisci(t))).length < 4) return pezzi;
  return pezzi.map(p => ({ ...p, t: p.t.replace(/\S+/g, t => STRANIERO.test(pulisci(t)) ? t.replace(/[.,]/g, x => x === '.' ? ',' : '.') : t) }));
}
export function leggi(pezzi) {
  pezzi = allItaliana(pezzi);
  const voto = s => {
    const t = lato => s.voci.reduce((n, v) => n + v[lato], 0), torna = (a, b) => b !== undefined && Math.abs(a - b) <= 0.05 ? 1 : 0;
    return 1000 * (torna(t('comp'), s.campi.totComp) + torna(t('tratt'), s.campi.totTratt)) + s.voci.filter(v => v.id).length;
  };
  return [3, 1.5, 5].map(t => leggiCon(pezzi, t)).reduce((a, b) => voto(b) > voto(a) ? b : a);
}

function leggiCon(pezzi, tolleranza) {
  const righe = inRighe(pezzi, tolleranza);
  const esito = { mese: null, anno: null, ccnl: null, daNome: false, agenzia: false, livello: null, livelloPer: {}, qualifica: null, finora: null, mensile: null, giornaliera: null, oraria: null, scritto: null, aParte: null, ratei: [], ore: false, voci: [], fuori: [], dedotti: [], campi: {} };
  const candidati = { totComp: [], totTratt: [], netto: [] }, campi = {}, annuale = {}, livelli = [], lavori = new Set();
  let colonne = null, pagina = 0, pezziUsati = 0, nome = null;
  for (const r of righe) if (annuale[r.pag] === undefined && r.celle.some(c => ANNUALE.test(norma(c.t)))) annuale[r.pag] = r.y + 8;

  righe.forEach((r, i) => {
    if (r.pag !== pagina) { colonne = null; pagina = r.pag; }
    // mese e anno
    if (!esito.mese) for (const c of r.celle) {
      const m = norma(c.t).match(new RegExp(`^(?:(?:mese|periodo|rata|cedolino|competenza|mensilita|busta|retribuzione|stipendio|paga)(?: (?:di|del|paga|retribuzione|riferimento|competenza|retributivo|retribuito|mese|e|anno))* )?(${MESI.join('|')}) (20\\d\\d)$`));
      if (m) { esito.mese = MESI.indexOf(m[1]) + 1; esito.anno = +m[2]; pezziUsati++; }
    }
    if (!esito.mese) r.celle.forEach((c, j) => { // in due caselle: «Ottobre» «2026»
      const m = MESI.indexOf(norma(c.t)), a = r.celle[j + 1]?.t.trim();
      if (m >= 0 && /^20\d\d$/.test(a || '')) { esito.mese = m + 1; esito.anno = +a; pezziUsati += 2; }
    });
    if (!esito.mese) meseInCifre(righe, i, esito);
    // il codice del contratto: esce solo se è uno di quelli che conosciamo, ed è una parola intera.
    // Chi lavora tramite agenzia ne ha due: per la paga conta quello dell'azienda utilizzatrice.
    const utilizzatrice = r.celle.some(c => /utilizzatrice/i.test(c.t));
    for (const c of r.celle) for (const p of c.t.split(/[^A-Za-z0-9]+/)) if (Object.hasOwn(CONTRATTI, p)) {
      if (AGENZIE.includes(p)) { esito.agenzia = true; esito.ccnl ??= p; } else if (utilizzatrice || !esito.ccnl || AGENZIE.includes(esito.ccnl)) esito.ccnl = p;
    }
    // senza codice, il nome: vale solo accanto a «CCNL» o «contratto»
    if (!nome) r.celle.forEach((c, j) => {
      const m = norma(c.t).match(/^(?:tipo |codice )?(?:ccnl|c c n l|contratto(?: collettivo| ccnl| applicato| nazionale| di lavoro)*)(?: |$)(.*)$/); if (!m || nome) return;
      const giu = righe.slice(i + 1, i + 4).filter(x => x.pag === r.pag && r.y - x.y < 16).flatMap(x => x.celle).find(d => d.x0 < c.x1 + 12 && d.x1 > c.x0 - 12);
      nome = daNome(m[1]) || (r.celle[j + 1] && daNome(norma(r.celle[j + 1].t))) || (giu && daNome(norma(giu.t))) || null;
    });
    r.celle.forEach((c, j) => {
      const n = norma(c.t); for (const [id, re] of LAVORI) if (re.test(n)) lavori.add(id);
      const m = c.t.match(/\b(?:livello|liv\.?|categoria|inquadramento)\s*:?\s*([0-9IVX]{1,4}|[A-Z][0-9]?|[0-9][A-Z])[°ª]?((?:\s*(?:super|plus|bis|junior))?)(?=$|[\s,;-])/i) || c.t.match(/^([0-9IVX]{1,4})[°ª]?\s*livello((?:\s+(?:super|bis|junior))?)$/i);
      if (m) livelli.push(m[1] + m[2]);
      else if (/^(?:livello|liv|categoria|cat|inquadramento|liv inq|livello (?:inquadramento|ccnl|categoria|contrattuale)|qualifica livello)$/.test(n)) for (let k = i; k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 20; k++) {
        const sotto = k === i ? r.celle[j + 1] : righe[k].celle.find(d => d.x0 < c.x1 + 12 && d.x1 > c.x0 - 12);
        if (sotto && sotto.t.length <= 12) livelli.push(sotto.t);
      }
    });
    if (esito.mensile === null) Object.assign(esito, pagaMensile(righe, i));
    if (!colonne && !esito.scritto) { const m = minimoScritto(righe, i); if (m) { esito.scritto = m.out; esito.mensile ??= m.mensile; } }
    const griglia = ratei(righe, i); if (griglia.length) { esito.ratei.push(...griglia); esito.ore ||= r.celle.some(c => /\(ORE\)/i.test(c.t)); pezziUsati += griglia.length * 4; colonne = null; return; }
    const tab = tabellaRatei(righe, i, eNumero, t => (eImporto(t) ? numero(t) : +t));
    if (tab) { for (const x of tab.ratei) if (!esito.ratei.some(y => y.id === x.id)) esito.ratei.push(x); esito.ore ||= tab.ore; pezziUsati += tab.ratei.length * 4; colonne = null; return; }
    const aParte = imposta(righe, i); if (aParte) campi.aParte ??= aParte;
    const rateo = unRateo(r); if (rateo) { esito.ratei.push(rateo); pezziUsati += 5; colonne = null; return; }
    if (r.celle.some(c => c.t.trim() === 'H')) esito.ore = true;
    // caselle: il numero è subito a destra, oppure subito sotto e prima della casella accanto
    let casella = false, chiude = false;
    r.celle.forEach((c, j) => {
      const campo = [...CAMPI, ...MINORI].find(k => k.re.test(norma(senzaCodice(c.t)))) || largo(c.t, !!colonne);
      if (campo && (TOTALI.includes(campo.id) || campo.id === 'soloNetto')) candidati[campo.id === 'soloNetto' ? 'netto' : campo.id].push(...vicini(righe, i, j));
      if (!campo || (!TOTALI.includes(campo.id) && r.y <= (annuale[r.pag] ?? -Infinity))) return;
      casella = true;
      const destra = r.celle[j + 1];
      let val = destra && eImporto(destra.t) ? destra : null;
      // un totale parziale scritto nella colonna «dato base» non chiude la tabella: sotto ci sono ancora contributi e tasse
      const lontano = h => Math.min(Math.abs(h.x1 - val.x1), Math.abs(h.x0 + h.x1 - val.x0 - val.x1) / 2), inBase = val && colonne?.length > 0 && colonne[0].filter(h => h.col !== 'desc').sort((a, b) => lontano(a) - lontano(b))[0]?.col === 'base';
      if (!val || (TOTALI.includes(campo.id) && !inBase)) chiude = true;
      const fino = destra ? destra.x0 - 1 : c.x1 + 90;
      for (let k = i + 1; !val && k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 20; k++) {
        // «U.D. 84,00  190,00» in una casella sola: il primo numero è l'ulteriore detrazione, non lo sconto per chi lavora
        const ud = righe[k].celle.findIndex((d, q) => norma(d.t) === 'u d' && eImporto(righe[k].celle[q + 1]?.t || ''));
        if (ud >= 0 && campo.id === 'detrLav' && campi.ultDetr === undefined) { campi.ultDetr = numero(righe[k].celle[ud + 1].t); pezziUsati += 2; }
        const numeri = righe[k].celle.filter((d, q) => eImporto(d.t) && (ud < 0 || q !== ud + 1));
        val = numeri.find(d => (d.x0 > c.x0 - 12 && d.x0 < fino) || (d.x0 <= c.x0 && d.x1 >= c.x1));
        if (numeri.length) break; // la casella è vuota: non prendere il numero di quella più in basso
      }
      if (val && campi[campo.id] === undefined) { campi[campo.id] = numero(val.t); if (campo.id === 'soloNetto') campi.stelle = val.t.includes('*'); pezziUsati += 2; }
      // la stessa casella una seconda volta, più in basso e con una cifra più alta: è il totale dell'anno fino a qui
      else if (val && campo.id === 'impFisc' && campi.finora === undefined && numero(val.t) > campi.impFisc && r.celle.length > 2) campi.finora = numero(val.t);
    });
    // il titolo di un riquadro sta su una riga senza importi: «TFR» può anche essere un pezzo di una voce
    if (!r.celle.some(c => eImporto(c.t)) && r.celle.some(c => FINE_TABELLA.test(norma(c.t)))) chiude = true;
    // intestazione: la tabella delle voci, oppure il riquadro dei contributi che alcuni programmi tengono a parte
    const testa = spezzaTitoli(r.celle).map(senzaTratti).map(c => ({ ...c, col: COLONNE.find(([, re]) => re.test(titolo(c.t)))?.[0] })).filter(c => c.col);
    const ci = k => testa.some(c => c.col === k);
    if (ci('comp') && ci('tratt')) {
      colonne = [testa.map(c => c.col === 'importo' ? { ...c, col: 'niente' } : c)];
      // «C I N»: la terza colonna di asterischi dice quali righe contano nel netto
      const n = r.celle.findIndex((c, j) => c.t === 'N' && r.celle[j - 1]?.t === 'I' && r.celle[j - 2]?.t === 'C'); if (n > 0) colonne[0].enne = r.celle[n];
      return;
    }
    if (ci('importo') && ci('aliq') && ci('base')) {
      colonne = [];
      for (const c of testa) { // lo stesso riquadro può ripetersi affiancato
        if (c.col === 'desc' || !colonne.length) colonne.push([]);
        colonne.at(-1).push(c.col === 'importo' ? { ...c, col: 'tratt' } : c);
      }
      return;
    }
    if (chiude) colonne = null;
    if (casella || !colonne) return;
    colonne.forEach((col, n) => {
      const da = n ? col[0].x0 - 6 : -Infinity, a = colonne[n + 1] ? colonne[n + 1][0].x0 - 6 : Infinity;
      const v = unaRiga(r.celle.filter(c => c.x0 >= da && c.x0 < a), col);
      if (v && col.enne) v.conta = r.celle.some(c => c.t === '*' && Math.abs(c.x0 + c.x1 - col.enne.x0 - col.enne.x1) < 10);
      // «Totale  436,14  2.000,50» sotto le due colonne
      if (v?.sub && v.comp > 0 && v.tratt > 0) { candidati.totComp.unshift(v.comp); candidati.totTratt.unshift(v.tratt); campi.totComp ??= v.comp; campi.totTratt ??= v.tratt; return; }
      if (v) { v.pag = r.pag; esito.voci.push(v); pezziUsati += v.id ? 2 : 1; }
    });
  });
  if (esito.voci.some(v => v.conta)) {
    // scritte sulla busta ma fuori dal netto: buoni pasto, TFR al fondo. Si mostrano a parte, solo se riconosciute
    esito.fuori = esito.voci.filter(v => v.conta === false && v.id && v.comp > 0).map(v => ({ ...v }));
    esito.voci = esito.voci.filter(v => v.conta !== false);
  }
  completa(esito, campi, candidati, righe);
  for (const v of [...esito.voci, ...esito.fuori]) { delete v.conta; delete v.pag; delete v.sub; }
  if (nome && (!esito.ccnl || (AGENZIE.includes(esito.ccnl) && !AGENZIE.includes(nome)))) { esito.ccnl = nome; esito.daNome = true; if (AGENZIE.includes(nome)) esito.agenzia = true; }
  for (const k of Object.keys(CONTRATTI)) { const l = livelloNoto(k, livelli); if (l) esito.livelloPer[k] = l; }
  esito.livello = livelloNoto(esito.ccnl, livelli); esito.qualifica = lavori.size === 1 ? [...lavori][0] : null;
  esito.coperti = contaCoperti(righe, pezziUsati);
  return esito;
}

// «Periodo 10/2026», «dal 01/10/2026 al 31/10/2026»: vale solo accanto a una parola che dice che è il mese di paga
function meseInCifre(righe, i, esito) {
  const r = righe[i], qui = r.celle.map(c => c.t).join(' '), sopra = righe[i - 1]?.pag === r.pag && righe[i - 1].y - r.y < 16 ? righe[i - 1].celle.map(c => c.t).join(' ') : '';
  if (!/\b(?:mese|periodo|rata|competenza|mensilit)/i.test(qui + ' ' + sopra)) return;
  const giorni = [...qui.matchAll(/\b\d{1,2}[/.-](\d{1,2})[/.-](20\d\d)\b/g)], corto = qui.match(/(?:^|[^\d/.-])(0?[1-9]|1[0-2])\s?[/-]\s?(20\d\d)\b/);
  const m = giorni.length === 2 && giorni[0][1] === giorni[1][1] && giorni[0][2] === giorni[1][2] ? giorni[0] : giorni.length ? null : corto;
  if (m && +m[1] >= 1 && +m[1] <= 12) { esito.mese = +m[1]; esito.anno = +m[2]; }
}
// «RETRIBUZIONE MENSILE» in un riquadro, accanto a quella oraria o giornaliera: è la paga intera, qualunque sia il mese
function pagaMensile(righe, i) {
  const r = righe[i], c = r.celle.find(x => norma(x.t) === 'retribuzione mensile');
  if (!c || !r.celle.some(x => /^retribuzione (?:oraria|giornaliera)$/.test(norma(x.t)))) return null;
  for (let k = i + 1; k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 20; k++) {
    if (!righe[k].celle.some(d => eImporto(d.t) && d.x0 > c.x0 - 12)) continue;
    const out = {};
    for (const d of righe[k].celle) if (eImporto(d.t)) { const m = norma(r.celle.findLast(x => x.x0 <= d.x0 + 4)?.t || '').match(/^retribuzione (mensile|giornaliera|oraria)$/); if (m) out[m[1]] ??= numero(d.t); }
    return out;
  }
  return null;
}
// Il riquadro in alto con i pezzi della paga: «Paga base 1.500,00 Contingenza 520,00», oppure i nomi sopra e i numeri sotto.
const PEZZI = [['base', /^(?:retr(?:ibuzione)? base|paga base|minimo(?: tabellare| contrattuale)?)$/], ['contingenza', /^(?:ind(?:ennita)? )?conting(?:enza)?$/], ['edr', /^e ?d ?r$/], ['ear', /^e ?a ?r$/], ['superAss', /^sup(?:erm\w*)?(?: ind\w*)? ass\w*$/], ['superNo', /^superm\w*(?: ind\w*)? n(?:on)? ass\w*$/], ['super', /^(?:superm\w*|s minimo)(?: ind\w*)?$/], ['integrazioni', /^integrazion[ei](?: aziendal[ei])?$/], ['scatti', /^scatti(?: di)?(?: anz\w*(?: ta)?)?$/]];
const TOTALE_PAGA = /^(?:\d\d )?totale(?: (?:elementi|retribuzione|paga|mensile)(?: della retribuzione| mensile)?)?$/;
function minimoScritto(righe, i) {
  const r = righe[i], out = { base: 0, contingenza: 0, edr: 0, ear: 0, superAss: 0, superNo: 0, super: 0, integrazioni: 0, scatti: 0 }, quale = t => PEZZI.find(([, re]) => re.test(norma(t).replace(/^\d\d /, '')))?.[0];
  if (!r.celle.some(c => quale(c.t) === 'base')) return null;
  const vicine = righe.slice(i, i + 16).filter(x => x.pag === r.pag && r.y - x.y < 110); let somma = 0;
  const metti = (nome, n) => { const k = quale(nome); if (k) out[k] ||= n; somma += n; };
  if (r.celle.some(c => eImporto(c.t.split(' ')[0]))) { // accanto: nome, numero, nome, numero
    // il riquadro può occupare più righe: si leggono anche quelle sotto, finché sono vicine e non arriva il totale
    for (const x of vicine.slice(0, 5)) {
      if (r.y - x.y >= 40) break;
      const coppie = [...x.celle.map(c => c.t).join(' ').matchAll(/([A-Za-z][A-Za-z.' ]*?)\s*:?\s+(\d[\d.]*,\d{2,5})(?=\s|$)/g)];
      if (coppie.some(m => TOTALE_PAGA.test(norma(m[1])))) break;
      for (const m of coppie) metti(m[1], numero(m[2]));
    }
  } else { // una riga di nomi e sotto una di numeri, anche più volte
    for (let k = 0; k < 6 && vicine[k + 1]; k += 2) {
      const nomi = vicine[k], sotto = vicine[k + 1]; if (nomi.y - sotto.y > 14) { if (!k) return null; break; }
      if (k && !nomi.celle.some(c => quale(c.t))) break;
      for (const d of sotto.celle) if (eImporto(d.t)) { const nome = nomi.celle.findLast(c => c.x0 <= d.x0 + 4)?.t || ''; if (!TOTALE_PAGA.test(norma(nome))) metti(nome, numero(d.t)); }
    }
  }
  // «TOTALE» vicino: vale solo se è davvero la somma dei pezzi
  const mensile = vicine.some(x => x.celle.some(c => TOTALE_PAGA.test(norma(c.t)))) ? vicine.flatMap(x => x.celle).filter(c => eImporto(c.t)).map(c => numero(c.t)).find(x => Math.abs(x - somma) <= 0.02 && somma > out.base - 0.01) ?? null : null;
  return out.base >= 500 ? { out, mensile } : null; // sotto è una paga a ore o a giorni, o un part-time molto piccolo: meglio niente
}
// Ferie e permessi in una griglia: i titoli sopra, «Maturati, Goduti, Residui totali» sotto, i numeri ancora sotto.
const GRIGLIA = [['residuo', /^res(?:idui)? anni prec$/], ['maturato', /^maturati$/], ['goduto', /^goduti$/], ['saldo', /^residui(?: totali)?$/]];
const GRUPPI = [['ferie', /^ferie(?: ore| giorni)?$/], ['rol', /^permessi riduzione orario(?: ore| giorni)?$/], ['exfest', /^permessi ex festivita(?: ore| giorni)?$/]];
function ratei(righe, i) {
  const gruppi = righe[i].celle.map(c => GRUPPI.find(([, re]) => re.test(norma(c.t)))?.[0]).filter(Boolean);
  if (gruppi.length < 2) return [];
  const vicine = righe.slice(i + 1, i + 5).filter(r => r.pag === righe[i].pag && righe[i].y - r.y < 24);
  const testa = vicine.flatMap(r => r.celle).map(c => ({ ...c, id: GRIGLIA.find(([, re]) => re.test(norma(c.t)))?.[0] })).filter(c => c.id).sort((a, b) => a.x0 - b.x0);
  if (testa.length !== gruppi.length * 4) return [];
  const out = gruppi.map(id => ({ id, maturato: 0, goduto: 0, residuo: 0, saldo: null }));
  for (const d of vicine.flatMap(r => r.celle).filter(d => eImporto(d.t))) {
    const k = testa.findLastIndex(c => c.x0 <= d.x0 + 4); if (k >= 0) out[Math.floor(k / 4)][testa[k].id] = numero(d.t);
  }
  return out.filter(x => x.saldo !== null);
}
// «Imposta sostitutiva»: una parte di paga tassata a parte, con la sua cifra e la sua tassa
function imposta(righe, i) {
  // anche in una riga sola: «Imp. sost. dell'irpef 2.000,00 20,00»
  const una = righe[i].celle.map(c => c.t), dove = una.findIndex(t => /^imp(?:osta)? sost(?:itutiva)?(?: dell?)?(?: irpef)?$/.test(norma(t))), due = una.slice(dove + 1).filter(eImporto).map(numero);
  if (dove >= 0 && due.length === 2 && due[1] < due[0] * 0.27) return { base: due[0], tassa: due[1] };
  const r = righe[i], j = r.celle.findIndex((c, k) => norma(c.t) === 'imponibile' && norma(r.celle[k + 1]?.t || '') === 'imposta');
  if (j < 0 || !righe.slice(Math.max(0, i - 3), i + 1).some(x => x.pag === r.pag && x.y - r.y < 12 && x.celle.some(c => norma(c.t) === 'imposta sostitutiva'))) return null;
  for (let k = i + 1; k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 14; k++) {
    const v = righe[k].celle.filter(d => eImporto(d.t) && d.x0 > r.celle[j].x0 - 12).slice(0, 2).map(d => numero(d.t));
    if (v.length === 2) return { base: v[0], tassa: v[1] };
  }
  return null;
}

// «FERIE : Matur. 133,541 Goduto 144,000 Res.AP 45,486 Saldo 35,027»
function unRateo(r) {
  const n = '(-?[\\d.]+,\\d{2,5}-?)?', m = r.celle.map(c => c.t).join(' ').match(new RegExp(`^([A-Za-z. ]{3,20}?)\\s*:?\\s*Matur\\S*\\s*${n}\\s*God\\S*\\s*${n}\\s*(?:Res\\S*(?:\\s*AP)?\\s*${n}\\s*)?Saldo\\s*${n}\\s*$`, 'i'));
  const tipo = m && RATEI.find(x => x.re.test(norma(m[1])));
  if (!tipo || !m[5]) return null;
  const [maturato, goduto, residuo, saldo] = m.slice(2).map(x => x ? numero(x) : 0);
  return { id: tipo.id, maturato, goduto, residuo, saldo };
}

function unaRiga(celle, colonne) {
  const riga = { id: null, comp: 0, tratt: 0 }, testo = [], aGiorni = celle.some(c => /^(?:giorni|gg)$/.test(norma(c.t)));
  celle.forEach((c, j) => {
    if (!eImporto(c.t)) { testo.push(c); return; }
    // fra parentesi = importo figurativo: scritto per informazione, non entra nei totali
    if (/^\($/.test(celle[j - 1]?.t) || /^\)$/.test(celle[j + 1]?.t)) return;
    const dist = h => Math.min(Math.abs(h.x1 - c.x1), Math.abs((h.x0 + h.x1 - c.x0 - c.x1) / 2));
    const vicina = colonne.filter(h => h.col !== 'desc').sort((a, b) => dist(a) - dist(b))[0], { col } = vicina;
    // troppo lontano da ogni titolo: è una colonna che non ha nome, per esempio le ore
    if (['comp', 'tratt'].includes(col) && dist(vicina) > 60) return;
    if (['comp', 'tratt', 'base', 'aliq'].includes(col)) riga[col] = numero(c.t);
    else if (col === 'qta') riga[c.t.includes('%') ? 'aliq' : aGiorni ? 'giorni' : 'ore'] = numero(c.t);
  });
  if (!riga.comp && !riga.tratt) return null;
  const inizio = Math.min(...colonne.filter(h => h.col !== 'desc').map(h => h.x0));
  const desc = testo.filter(c => c.x0 < inizio && !/^(?:[A-Z]{0,3}\d{1,6}\*?|[*\s]+)$/.test(c.t) && !UNITA.test(norma(c.t)))
    .map(c => c.t);
  const lato = riga.tratt ? 'tratt' : 'comp';
  // Accanto alla voce può esserci altro testo (una nota, una spiegazione): si toglie da sinistra, una cella intera alla volta.
  // Resta la regola: ciò che rimane deve corrispondere per intero, ed esce solo l'id.
  for (let k = 0; k < desc.length && !riga.id; k++) riga.id = riconosci(senzaCodice(desc.slice(k).join(' '))).find(x => x.lato === lato)?.id ?? null;
  const intera = senzaCodice(desc.join(' '));
  // secondo tentativo, con le parole chiave: serve per le abbreviazioni che non abbiamo mai visto
  riga.id ??= riconosciLargo(intera, lato);
  // un contributo aggiuntivo fra le competenze è una restituzione: la segna qui, `completa` controlla che i totali tornino
  if (lato === 'comp' && riconosciLargo(intera, 'tratt') === 'ivs1') riga.id = 'ivs1';
  if (/^totale\b/.test(canone(intera))) riga.sub = true;
  return riga;
}

function completa(esito, campi, candidati, righe) {
  const c = esito.campi, tot = lato => esito.voci.reduce((s, v) => s + v[lato], 0);
  for (const k of CAMPI) if (campi[k.id] !== undefined) c[k.id] = campi[k.id];
  if (c.netto === undefined && campi.soloNetto !== undefined && campi.stelle) c.netto = campi.soloNetto;
  // Tasse e assegni scritti solo in un riquadro: diventano righe, ma soltanto se così il totale torna.
  const aggiungi = (id, lato, n, totale) => {
    if (n && totale !== undefined && !esito.voci.some(v => v.id === id) && Math.abs(tot(lato) + n - totale) <= 0.05) esito.voci.push({ id, comp: 0, tratt: 0, [lato]: n });
  };  const riquadri = () => {
  // IRPEF e imposta ridotta insieme: due righe, solo se la somma scritta e il totale lo confermano
  const p = campi.aParte, due = p && c.irpefNetta !== undefined && Math.abs(c.irpefNetta + p.tassa - campi.irpefSost) <= 0.02 && Math.abs(tot('tratt') + campi.irpefSost - c.totTratt) <= 0.05;
  if (due && !esito.voci.some(v => ['irpef', 'sostitutiva'].includes(v.id))) {
    esito.aParte = p.base; esito.voci.push({ id: 'irpef', comp: 0, tratt: c.irpefNetta }, { id: 'sostitutiva', comp: 0, tratt: p.tassa });
  }
  // contributi e IRPEF scritti solo nei riquadri in fondo: insieme fanno il totale
  if (c.irpefNetta && campi.ctrTot && c.totTratt !== undefined && !esito.voci.some(v => ['irpef', 'ivs'].includes(v.id)) && Math.abs(tot('tratt') + c.irpefNetta + campi.ctrTot - c.totTratt) <= 0.05)
    esito.voci.push({ id: 'ivs', comp: 0, tratt: campi.ctrTot, ...(c.impPrev ? { base: c.impPrev } : {}) }, { id: 'irpef', comp: 0, tratt: c.irpefNetta });
  // Tasse scritte solo nei riquadri: imposta netta, imposta ridotta e conguaglio di fine anno. Entrano insieme, e solo se così il totale torna.
  if (c.irpefNetta > 0 && c.totTratt !== undefined && !esito.voci.some(v => PER_ID[v.id]?.gruppo === 'irpef')) {
    const reso = esito.voci.find(v => v.id === 'ivs1' && v.comp > 0 && !v.tratt), parti = [campi.aParte && ['sostitutiva', campi.aParte.tassa], campi.congDebito > 0 && ['conguagliodebito', campi.congDebito], campi.congCredito > 0 && ['irpefmeno', -campi.congCredito], reso && ['ivs1meno', -reso.comp]].filter(Boolean);
    for (let k = 0; k < 2 ** parti.length; k++) {
      const scelte = parti.filter((_, i) => k & (2 ** i)); if (!scelte.length || Math.abs(tot('tratt') + c.irpefNetta + scelte.reduce((t, x) => t + x[1], 0) - c.totTratt) > 0.05) continue;
      esito.voci.push({ id: 'irpef', comp: 0, tratt: c.irpefNetta });
      for (const [id, n] of scelte) if (id === 'ivs1meno') Object.assign(reso, { id, comp: 0, tratt: n }); else esito.voci.push({ id, comp: 0, tratt: n });
      if (scelte.some(x => x[0] === 'sostitutiva')) esito.aParte = campi.aParte.base;
      break;
    }
  }
  aggiungi('ivs', 'tratt', campi.ctrTot, c.totTratt);
  aggiungi('irpef', 'tratt', c.irpefNetta, c.totTratt);
  };
  riquadri(); quadra(esito, candidati, righe, campi);
  if (!esito.voci.some(v => v.comp)) senzaTitoli(esito, campi, righe);
  riquadri();
  // l'imponibile del mese a volte sta solo sulla riga dei contributi
  const ivs = esito.voci.find(v => v.id === 'ivs');
  if (c.impPrev === undefined && ivs?.base) c.impPrev = ivs.base;
  const fam = (campi.fam1 || 0) + (campi.fam2 || 0) + (campi.fam3 || 0);
  if (c.detrFam === undefined && fam) c.detrFam = Math.round(fam * 100) / 100;
  esito.finora = campi.finora ?? null;
  // «Netto» da solo può essere un cognome: vale se ha gli asterischi davanti o se è il totale giusto
  if (c.netto === undefined && campi.soloNetto !== undefined && (campi.stelle || Math.abs(c.totComp - c.totTratt - campi.soloNetto) <= 1)) c.netto = campi.soloNetto;

  aggiungi('anf', 'comp', campi.anf, c.totComp);
  if (c.irpefNetta === undefined) { const x = esito.voci.find(v => v.id === 'irpef'); if (x) c.irpefNetta = x.tratt; }
}

// Dentro la tabella «Ritenute previdenziali» o «Imposta netta» sono righe, non caselle.
function largo(t, inTabella) { const k = eImporto(t) ? null : campoLargo(senzaCodice(t)); return k && inTabella && ['ctrTot', 'irpefNetta'].includes(k.id) ? null : k; }
// Tutti gli importi vicini a un'etichetta: a destra, sotto e sopra. Quale è giusto lo decidono i conti.
function vicini(righe, i, j) {
  const r = righe[i], c = r.celle[j], out = r.celle.slice(j + 1).filter(d => eImporto(d.t) && d.x0 - c.x1 < 300).map(d => numero(d.t));
  for (let k = i + 1; k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 32; k++) out.push(...righe[k].celle.filter(d => eImporto(d.t) && d.x1 > c.x0 - 40 && d.x0 < c.x1 + 60).map(d => numero(d.t)));
  for (let k = i - 1; k >= 0 && righe[k].pag === r.pag && righe[k].y - r.y < 24; k--) out.push(...righe[k].celle.filter(d => eImporto(d.t) && d.x1 > c.x0 - 20 && d.x0 < c.x1 + 40).map(d => numero(d.t)));
  return out.slice(0, 12);
}
// I tre numeri che contano devono tornare: guadagnato meno tolto fa netto. Se non tornano si provano gli altri vicini alle etichette;
// se manca un'etichetta si ricava il numero dalle righe. Quello che è ricavato, e non letto, si segna in `dedotti`.
function quadra(esito, candidati, righe, campi) {
  const c = esito.campi, c2 = n => Math.round(n * 100) / 100, somma = l => c2(esito.voci.reduce((s, v) => s + v[l], 0)), torna = (a, b, t = 0.05) => Math.abs(a - b) <= t;
  const buoni = () => [c.totComp, c.totTratt, c.netto].every(Number.isFinite) && torna(c.totComp - c.totTratt, c.netto, 1);
  // se righe e totali vanno d'accordo, un netto che non torna è una cosa da chiedere: non si cerca un altro numero che faccia comodo
  const fisso = { C: c.totComp > 0 && torna(somma('comp'), c.totComp), T: c.totTratt > 0 && torna(somma('tratt'), c.totTratt) };
  if (!buoni() && !(fisso.C && fisso.T)) {
    const pool = { ...candidati, ...(fisso.C ? { totComp: [c.totComp] } : {}), ...(fisso.T ? { totTratt: [c.totTratt] } : {}), netto: [...candidati.netto, ...(campi.soloNetto !== undefined ? [campi.soloNetto] : [])] };
    let meglio = null;
    for (const [a, C] of pool.totComp.entries()) for (const [b, T] of pool.totTratt.entries()) for (const [d, N] of pool.netto.entries())
      if (C > 0 && T >= 0 && N > 0 && C >= N && (T > 0 || C === N) && torna(C - T, N, 1) && (!meglio || a + b + d < meglio.voto)) meglio = { voto: a + b + d, C, T, N };
    if (meglio) Object.assign(c, { totComp: meglio.C, totTratt: meglio.T, netto: meglio.N });
  }
  // la stessa busta stampata in due copie, o i subtotali contati insieme alle righe: si tiene la parte che torna
  const prova = f => { const v = esito.voci.filter(f), t = l => c2(v.reduce((s, x) => s + x[l], 0)); return v.length > 0 && v.length < esito.voci.length && torna(t('comp'), c.totComp) && torna(t('tratt'), c.totTratt) ? v : null; };
  if (Number.isFinite(c.totComp) && Number.isFinite(c.totTratt) && !(torna(somma('comp'), c.totComp) && torna(somma('tratt'), c.totTratt))) {
    const v = prova(x => !x.sub) || [...new Set(esito.voci.map(x => x.pag))].map(p => prova(x => x.pag === p) || prova(x => x.pag === p && !x.sub)).find(Boolean); if (v) esito.voci = v;
  }
  if (buoni()) return;
  const importi = righe.flatMap(r => r.celle).filter(x => eImporto(x.t)).map(x => numero(x.t)), C = somma('comp'), T = somma('tratt');
  const metti = (id, n) => { c[id] = c2(n); esito.dedotti.push(id); };
  const nettoLetto = [c.netto, campi.soloNetto, ...candidati.netto].find(n => n > 0 && C > 0 && torna(C - T, n, 1));
  if (C > 0 && T > 0 && (nettoLetto || (c.netto === undefined && !candidati.netto.length))) { // le righe da sole danno il netto scritto
    const n = nettoLetto ?? importi.find(x => x > 0 && torna(C - T, x, 1) && !torna(x, C));
    if (n) { c.netto = n; if (!torna(c.totComp ?? NaN, C)) metti('totComp', C); if (!torna(c.totTratt ?? NaN, T)) metti('totTratt', T); return; }
  }
  if (c.totComp > 0 && c.totTratt >= 0 && c.netto === undefined) { const x = importi.find(n => torna(c.totComp - c.totTratt, n, 1) && n !== c.totComp); if (x) c.netto = x; else metti('netto', c.totComp - c.totTratt); return; }
  if (c.totComp > 0 && c.netto > 0 && c.totTratt === undefined && c.totComp >= c.netto) { metti('totTratt', c.totComp - c.netto); return; }
  if (c.netto > 0 && c.totTratt > 0 && c.totComp === undefined) metti('totComp', c.netto + c.totTratt);
}
// La tabella non ha titoli che conosciamo: le colonne si trovano dagli importi allineati a destra, e valgono solo se le somme fanno i totali scritti.
function senzaTitoli(esito, campi, righe) {
  const c = esito.campi, c2 = n => Math.round(n * 100) / 100; if (!(c.totComp > 0)) return;
  const utili = righe.filter(r => r.celle.length > 1 && !eImporto(r.celle[0].t) && r.celle.some(x => /[a-z]{3}/i.test(x.t)) && r.celle.some(x => eImporto(x.t)) && !r.celle.some(x => largo(x.t, true) || CAMPI.some(k => k.id !== 'irpefNetta' && k.re.test(norma(x.t)))));
  const gruppi = [];
  for (const r of utili) for (const x of r.celle.filter(x => eImporto(x.t))) { let g = gruppi.find(g => Math.abs(g.x1 - x.x1) < 5); if (!g) gruppi.push(g = { x1: x.x1, x0: x.x0, r: [] }); g.x0 = Math.min(g.x0, x.x0); g.r.push([r, numero(x.t)]); }
  const somma = g => c2(g.r.reduce((s, [, n]) => s + n, 0)), box = c2((campi.ctrTot || 0) + (c.irpefNetta || 0));
  const A = gruppi.find(g => Math.abs(somma(g) - c.totComp) <= 0.05); if (!A) return;
  const B = gruppi.find(g => g !== A && [0, box, campi.ctrTot || 0, c.irpefNetta || 0].some(x => Math.abs(somma(g) + x - c.totTratt) <= 0.05));
  const colonne = gruppi.map(g => ({ x0: g.x0, x1: g.x1, col: g === A ? 'comp' : g === B ? 'tratt' : 'niente' }));
  const nuove = utili.map(r => unaRiga(r.celle, colonne)).filter(Boolean);
  if (Math.abs(nuove.reduce((s, v) => s + v.comp, 0) - c.totComp) <= 0.05) esito.voci = [...nuove, ...esito.voci.filter(v => v.tratt && !nuove.some(n => n.id === v.id))];
}
// «TRATTENUTE COMPETENZE» scritto come un pezzo solo: si divide, in proporzione alle lettere
function spezzaTitoli(celle) {
  return celle.flatMap(c => {
    const n = norma(c.t); if (!/(?:competenze|spettanze|accrediti|a credito)/.test(n) || !/(?:trattenute|ritenute|addebiti|a debito)/.test(n) || /totale|tot /.test(n)) return [c];
    const w = (c.x1 - c.x0) / c.t.length; return [...c.t.matchAll(/\s{2,}\S/.test(c.t.trim()) ? /\S+(?: \S+)*/g : /\S+/g)].map(m => ({ t: m[0], x0: c.x0 + m.index * w, x1: c.x0 + (m.index + m[0].length) * w }));
  });
}

// Quante cose sono rimaste fuori, per dirlo alla persona. Solo conteggi.
function contaCoperti(righe, usati) {
  const testo = righe.map(r => r.celle.map(c => c.t).join(' ')).join(' ');
  const cf = (testo.match(/\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b/gi) || []).filter(cfValido).length;
  const iban = (testo.match(/\bIT\s?\d{2}(?:\s?[A-Z0-9]){23}/gi) || []).filter(ibanValido).length;
  const celle = righe.reduce((s, r) => s + r.celle.length, 0);
  return { celle, usate: Math.min(usati, celle), cf, iban };
}
export function ibanValido(s) {
  const p = s.replace(/\s/g, '').toUpperCase();
  if (!/^IT\d{2}[A-Z]\d{10}[A-Z0-9]{12}$/.test(p)) return false;
  let r = 0;
  for (const ch of p.slice(4) + p.slice(0, 4)) r = +(String(r) + parseInt(ch, 36)) % 97;
  return r === 1;
}
const DISPARI = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23];
export function cfValido(s) {
  const p = s.toUpperCase();
  if (!/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(p)) return false;
  let tot = 0;
  for (let i = 0; i < 15; i++) { const n = /\d/.test(p[i]) ? +p[i] : p.charCodeAt(i) - 65; tot += i % 2 ? n : DISPARI[n]; }
  return tot % 26 === p.charCodeAt(15) - 65;
}
