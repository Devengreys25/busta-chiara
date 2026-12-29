// Dal PDF ai numeri. Entra testo con la sua posizione, esce SOLO: id di voci note, importi, mese e anno.
// Nessuna stringa del documento lascia questo file: lo prova prove/censura.test.js.
import { AGENZIE, CONTRATTI } from './contratti.js';
import { CAMPI, MESI, MINORI, RATEI, norma, riconosci } from './voci.js';

const IMPORTO = /^-?(?:\d{1,3}(?:\.\d{3})+|\d{1,6}),\d{2,5}-?$/;
const pulisci = t => t.replace(/[€%\s]/g, '').replace(/^\*+/, '');
const eImporto = t => IMPORTO.test(pulisci(t));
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
  ['comp', /^(?:competenze|spettanze)$/], ['tratt', /^(?:trattenute|ritenute)$/],
  ['base', /^(?:base|imponibil[ei]|dato base|importo base|importo unitario|(?:anno )?impon rata)$/], ['aliq', /^(?:aliquot[ae]|aliq|perc|percentuale)$/],
  ['qta', /^(?:quantita|qta|q ta|ore|ore gg|ore giorni|giorni|riferimento)$/], ['importo', /^importo$/], ['niente', /^(?:unita(?: di)?(?: misura)?|u m|totale contributi|figurativ[ei]|importi figurati)$/],
  ['desc', /^(?:(?:voce )?descrizione(?: voce| contributo)?|voce|voci|voci variabili(?: del mese)?|contributo|codice)$/],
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

export function leggi(pezzi) {
  const voto = s => {
    const t = lato => s.voci.reduce((n, v) => n + v[lato], 0), torna = (a, b) => b !== undefined && Math.abs(a - b) <= 0.05 ? 1 : 0;
    return 1000 * (torna(t('comp'), s.campi.totComp) + torna(t('tratt'), s.campi.totTratt)) + s.voci.filter(v => v.id).length;
  };
  return [3, 1.5, 5].map(t => leggiCon(pezzi, t)).reduce((a, b) => voto(b) > voto(a) ? b : a);
}

function leggiCon(pezzi, tolleranza) {
  const righe = inRighe(pezzi, tolleranza);
  const esito = { mese: null, anno: null, ccnl: null, agenzia: false, livello: null, qualifica: null, finora: null, mensile: null, giornaliera: null, oraria: null, scritto: null, aParte: null, ratei: [], ore: false, voci: [], fuori: [], campi: {} };
  const campi = {}, annuale = {}, livelli = [], lavori = new Set();
  let colonne = null, pagina = 0, pezziUsati = 0;
  for (const r of righe) if (annuale[r.pag] === undefined && r.celle.some(c => ANNUALE.test(norma(c.t)))) annuale[r.pag] = r.y + 8;

  righe.forEach((r, i) => {
    if (r.pag !== pagina) { colonne = null; pagina = r.pag; }
    // mese e anno
    if (!esito.mese) for (const c of r.celle) {
      const m = norma(c.t).match(new RegExp(`^(?:(?:mese|periodo)(?: di)?(?: paga| retribuzione)? )?(${MESI.join('|')}) (20\\d\\d)$`));
      if (m) { esito.mese = MESI.indexOf(m[1]) + 1; esito.anno = +m[2]; pezziUsati++; }
    }
    if (!esito.mese) r.celle.forEach((c, j) => { // in due caselle: «Ottobre» «2026»
      const m = MESI.indexOf(norma(c.t)), a = r.celle[j + 1]?.t.trim();
      if (m >= 0 && /^20\d\d$/.test(a || '')) { esito.mese = m + 1; esito.anno = +a; pezziUsati += 2; }
    });
    // il codice del contratto: esce solo se è uno di quelli che conosciamo, ed è una parola intera.
    // Chi lavora tramite agenzia ne ha due: per la paga conta quello dell'azienda utilizzatrice.
    const utilizzatrice = r.celle.some(c => /utilizzatrice/i.test(c.t));
    for (const c of r.celle) for (const p of c.t.split(/[^A-Za-z0-9]+/)) if (Object.hasOwn(CONTRATTI, p)) {
      if (AGENZIE.includes(p)) { esito.agenzia = true; esito.ccnl ??= p; } else if (utilizzatrice || !esito.ccnl || AGENZIE.includes(esito.ccnl)) esito.ccnl = p;
    }
    r.celle.forEach((c, j) => {
      const n = norma(c.t); for (const [id, re] of LAVORI) if (re.test(n)) lavori.add(id);
      const m = c.t.match(/\b(?:livello|liv\.?|categoria)\s*:?\s*([0-9IVX]{1,4}|[A-Z][0-9]?|[0-9][A-Z])[°ª]?((?:\s+(?:super|plus|bis|junior))?)(?=$|[\s,;-])/i) || c.t.match(/^([0-9IVX]{1,4})[°ª]?\s*livello((?:\s+(?:super|bis|junior))?)$/i);
      if (m) livelli.push(m[1] + m[2]);
      else if (/^(?:livello|liv|categoria|inquadramento|livello inquadramento)$/.test(n)) for (let k = i; k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 20; k++) {
        const sotto = k === i ? r.celle[j + 1] : righe[k].celle.find(d => d.x0 < c.x1 + 12 && d.x1 > c.x0 - 12);
        if (sotto && sotto.t.length <= 12) livelli.push(sotto.t);
      }
    });
    if (esito.mensile === null) Object.assign(esito, pagaMensile(righe, i));
    if (!colonne) esito.scritto ??= minimoScritto(righe, i);
    const griglia = ratei(righe, i); if (griglia.length) { esito.ratei.push(...griglia); esito.ore ||= r.celle.some(c => /\(ORE\)/i.test(c.t)); pezziUsati += griglia.length * 4; colonne = null; return; }
    const aParte = imposta(righe, i); if (aParte) campi.aParte ??= aParte;
    const rateo = unRateo(r); if (rateo) { esito.ratei.push(rateo); pezziUsati += 5; colonne = null; return; }
    if (r.celle.some(c => c.t.trim() === 'H')) esito.ore = true;
    // caselle: il numero è subito a destra, oppure subito sotto e prima della casella accanto
    let casella = false, chiude = false;
    r.celle.forEach((c, j) => {
      const campo = [...CAMPI, ...MINORI].find(k => k.re.test(norma(senzaCodice(c.t))));
      if (!campo || (!TOTALI.includes(campo.id) && r.y <= (annuale[r.pag] ?? -Infinity))) return;
      casella = true;
      const destra = r.celle[j + 1];
      let val = destra && eImporto(destra.t) ? destra : null;
      if (!val || TOTALI.includes(campo.id)) chiude = true;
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
    const testa = r.celle.map(senzaTratti).map(c => ({ ...c, col: COLONNE.find(([, re]) => re.test(titolo(c.t)))?.[0] })).filter(c => c.col);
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
      if (v) { esito.voci.push(v); pezziUsati += v.id ? 2 : 1; }
    });
  });
  if (esito.voci.some(v => v.conta)) {
    // scritte sulla busta ma fuori dal netto: buoni pasto, TFR al fondo. Si mostrano a parte, solo se riconosciute
    esito.fuori = esito.voci.filter(v => v.conta === false && v.id && v.comp > 0).map(({ conta, ...v }) => v);
    esito.voci = esito.voci.filter(v => v.conta !== false);
  }
  for (const v of esito.voci) delete v.conta;
  completa(esito, campi);
  esito.livello = livelloNoto(esito.ccnl, livelli); esito.qualifica = lavori.size === 1 ? [...lavori][0] : null;
  esito.coperti = contaCoperti(righe, pezziUsati);
  return esito;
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
const PEZZI = [['base', /^(?:retr(?:ibuzione)? base|paga base|minimo(?: tabellare| contrattuale)?)$/], ['contingenza', /^(?:ind(?:ennita)? )?conting(?:enza)?$/], ['edr', /^e ?d ?r$/], ['ear', /^e ?a ?r$/]];
function minimoScritto(righe, i) {
  const r = righe[i], out = { base: 0, contingenza: 0, edr: 0, ear: 0 }, quale = t => PEZZI.find(([, re]) => re.test(norma(t)))?.[0];
  if (r.celle.some(c => eImporto(c.t.split(' ')[0]))) { // accanto: nome, numero, nome, numero
    // il riquadro può occupare più righe: si leggono anche le tre sotto, se sono vicine
    if (!r.celle.some(c => quale(c.t) === 'base')) return null;
    for (const x of righe.slice(i, i + 4).filter(x => x.pag === r.pag && r.y - x.y < 36)) for (const m of x.celle.map(c => c.t).join(' ').matchAll(/([A-Za-z][A-Za-z.' ]*?)\s+(\d[\d.]*,\d{2,5})(?=\s|$)/g)) { const k = quale(m[1]); if (k) out[k] ||= numero(m[2]); }
  } else if (r.celle.some(c => quale(c.t) === 'base')) {
    const sotto = righe[i + 1]; if (!sotto || sotto.pag !== r.pag || r.y - sotto.y > 14) return null;
    for (const d of sotto.celle) if (eImporto(d.t)) { const k = quale(r.celle.findLast(c => c.x0 <= d.x0 + 4)?.t || ''); if (k) out[k] ||= numero(d.t); }
  }
  return out.base >= 500 ? out : null; // sotto è una paga a ore o a giorni, o un part-time molto piccolo: meglio niente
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
    const { col } = colonne.filter(h => h.col !== 'desc').sort((a, b) => dist(a) - dist(b))[0];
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
  return riga;
}

function completa(esito, campi) {
  const c = esito.campi, tot = lato => esito.voci.reduce((s, v) => s + v[lato], 0);
  for (const k of CAMPI) if (campi[k.id] !== undefined) c[k.id] = campi[k.id];
  // l'imponibile del mese a volte sta solo sulla riga dei contributi
  const ivs = esito.voci.find(v => v.id === 'ivs');
  if (c.impPrev === undefined && ivs?.base) c.impPrev = ivs.base;
  const fam = (campi.fam1 || 0) + (campi.fam2 || 0) + (campi.fam3 || 0);
  if (c.detrFam === undefined && fam) c.detrFam = Math.round(fam * 100) / 100;
  esito.finora = campi.finora ?? null;
  // «Netto» da solo può essere un cognome: vale se ha gli asterischi davanti o se è il totale giusto
  if (c.netto === undefined && campi.soloNetto !== undefined && (campi.stelle || Math.abs(c.totComp - c.totTratt - campi.soloNetto) <= 1)) c.netto = campi.soloNetto;
  // Tasse e assegni scritti solo in un riquadro: diventano righe, ma soltanto se così il totale torna.
  const aggiungi = (id, lato, n, totale) => {
    if (n && totale !== undefined && !esito.voci.some(v => v.id === id) && Math.abs(tot(lato) + n - totale) <= 0.05) esito.voci.push({ id, comp: 0, tratt: 0, [lato]: n });
  };
  // IRPEF e imposta ridotta insieme: due righe, solo se la somma scritta e il totale lo confermano
  const p = campi.aParte, due = p && c.irpefNetta !== undefined && Math.abs(c.irpefNetta + p.tassa - campi.irpefSost) <= 0.02 && Math.abs(tot('tratt') + campi.irpefSost - c.totTratt) <= 0.05;
  if (due && !esito.voci.some(v => ['irpef', 'sostitutiva'].includes(v.id))) {
    esito.aParte = p.base; esito.voci.push({ id: 'irpef', comp: 0, tratt: c.irpefNetta }, { id: 'sostitutiva', comp: 0, tratt: p.tassa });
  }
  aggiungi('irpef', 'tratt', c.irpefNetta, c.totTratt);
  aggiungi('anf', 'comp', campi.anf, c.totComp);
  if (c.irpefNetta === undefined) { const x = esito.voci.find(v => v.id === 'irpef'); if (x) c.irpefNetta = x.tratt; }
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
