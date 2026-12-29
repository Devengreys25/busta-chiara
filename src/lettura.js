// Dal PDF ai numeri. Entra testo con la sua posizione, esce SOLO: id di voci note, importi, mese e anno.
// Nessuna stringa del documento lascia questo file: lo prova prove/censura.test.js.
import { CAMPI, MESI, norma, riconosci } from './voci.js';

const IMPORTO = /^-?(?:\d{1,3}(?:\.\d{3})+|\d{1,6}),\d{2,5}-?$/;
const pulisci = t => t.replace(/[€%\s]/g, '');
const eImporto = t => IMPORTO.test(pulisci(t));
export function numero(t) {
  const p = pulisci(t), n = parseFloat(p.replace(/-/g, '').replace(/\./g, '').replace(',', '.'));
  return p.includes('-') ? -n : n;
}

export function inRighe(pezzi) {
  const righe = [];
  for (const p of pezzi.filter(p => p.t.trim()).sort((a, b) => a.pag - b.pag || b.y - a.y || a.x - b.x)) {
    const r = righe.at(-1);
    if (r && r.pag === p.pag && Math.abs(r.y - p.y) < 3) r.pezzi.push(p);
    else righe.push({ pag: p.pag, y: p.y, pezzi: [p] });
  }
  for (const r of righe) {
    r.celle = [];
    for (const p of r.pezzi.sort((a, b) => a.x - b.x)) {
      const c = r.celle.at(-1);
      // due numeri vicini sono due colonne, mai un numero solo
      if (c && p.x - c.x1 < p.h * 0.6 && !(eImporto(c.t) && eImporto(p.t))) { c.t += (p.x - c.x1 > p.h * 0.12 ? ' ' : '') + p.t; c.x1 = p.x + p.w; }
      else r.celle.push({ t: p.t.trim(), x0: p.x, x1: p.x + p.w });
    }
  }
  return righe;
}

const COLONNE = [
  ['comp', /^(?:competenze|spettanze)$/], ['tratt', /^(?:trattenute|ritenute)$/],
  ['base', /^(?:base|imponibile|dato base|importo base|importo unitario)$/], ['aliq', /^(?:aliquota|aliq|perc|percentuale)$/],
  ['qta', /^(?:quantita|qta|q ta|ore|ore gg|ore giorni|giorni|riferimento)$/], ['desc', /^(?:descrizione|voce|voci|descrizione voce)$/],
];

export function leggi(pezzi) {
  const righe = inRighe(pezzi);
  const esito = { mese: null, anno: null, voci: [], campi: {} };
  let colonne = null, pagina = 0, pezziUsati = 0;

  righe.forEach((r, i) => {
    if (r.pag !== pagina) { colonne = null; pagina = r.pag; }
    // mese e anno
    if (!esito.mese) for (const c of r.celle) {
      const m = norma(c.t).match(new RegExp(`^(?:(?:mese|periodo)(?: di)?(?: paga| retribuzione)? )?(${MESI.join('|')}) (20\\d\\d)$`));
      if (m) { esito.mese = MESI.indexOf(m[1]) + 1; esito.anno = +m[2]; pezziUsati++; }
    }
    // caselle: il numero è subito a destra, oppure subito sotto
    let casella = false;
    r.celle.forEach((c, j) => {
      const campo = CAMPI.find(k => k.re.test(norma(c.t)));
      if (!campo) return;
      casella = true;
      let val = r.celle[j + 1] && eImporto(r.celle[j + 1].t) ? r.celle[j + 1] : null;
      for (let k = i + 1; !val && k < righe.length && righe[k].pag === r.pag && r.y - righe[k].y < 26; k++) {
        const sotto = righe[k].celle.filter(d => eImporto(d.t) && d.x1 > c.x0 - 12 && d.x0 < c.x1 + 12);
        const lontano = d => Math.min(Math.abs(d.x0 - c.x0), Math.abs(d.x1 - c.x1));
        val = sotto.sort((a, b) => lontano(a) - lontano(b))[0];
      }
      if (val && esito.campi[campo.id] === undefined) { esito.campi[campo.id] = numero(val.t); pezziUsati += 2; }
    });
    if (casella) { colonne = null; return; }
    // intestazione della tabella
    const testa = r.celle.map(c => ({ ...c, col: COLONNE.find(([, re]) => re.test(norma(c.t)))?.[0] })).filter(c => c.col);
    if (testa.some(c => c.col === 'comp') && testa.some(c => c.col === 'tratt')) { colonne = testa; return; }
    if (!colonne) return;
    // una riga della tabella
    const riga = { id: null, comp: 0, tratt: 0 };
    const testo = [];
    for (const c of r.celle) {
      if (!eImporto(c.t)) { testo.push(c); continue; }
      const dist = h => Math.min(Math.abs(h.x1 - c.x1), Math.abs((h.x0 + h.x1 - c.x0 - c.x1) / 2));
      const col = colonne.filter(h => h.col !== 'desc').sort((a, b) => dist(a) - dist(b))[0].col;
      if (col !== 'qta') riga[col] = numero(c.t);
    }
    if (!riga.comp && !riga.tratt) return;
    const inizio = Math.min(...colonne.filter(h => ['qta', 'base', 'aliq', 'comp', 'tratt'].includes(h.col)).map(h => h.x0));
    const desc = testo.filter(c => c.x0 < inizio && !/^[A-Z]{0,2}\d{1,6}\*?$/.test(c.t)).map(c => c.t).join(' ').replace(/^[A-Z]{0,2}\d{3,6} (?=\D)/, '');
    const lato = riga.tratt ? 'tratt' : 'comp';
    const trovate = riconosci(desc);
    const voce = trovate.find(x => x.lato === lato) || null;
    if (voce) { riga.id = voce.id; pezziUsati++; }
    pezziUsati++;
    esito.voci.push(riga);
  });
  const c = esito.campi;
  if (c.irpefNetta === undefined) { const x = esito.voci.find(v => v.id === 'irpef'); if (x) c.irpefNetta = x.tratt; }
  esito.coperti = contaCoperti(righe, pezziUsati);
  return esito;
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
