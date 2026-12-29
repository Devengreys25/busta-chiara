// I dati che contano: contratto, livello, paga fissa e ferie, scritti in molti modi diversi. Tutto inventato.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leggi } from '../src/lettura.js';
import { CONTRATTI } from '../src/contratti.js';
import { controlla } from '../src/controlli.js';
import { datiCheContano, scrivi } from '../src/essenziali.js';
import { ralDaBusta } from '../src/stipendio.js';

let seme = 7;
const caso = n => { seme = (seme + 0x6D2B79F5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }, uno = a => a[caso(a.length)], c2 = n => Math.round(n * 100) / 100;
const it = (n, d = 2) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const NOMI = { H011: ['CCNL Terziario Confcommercio', 'CCNL COMMERCIO', 'Contratto: Terziario, distribuzione e servizi'], C011: ['CCNL Metalmeccanici Industria', 'C.C.N.L. METALMECCANICA'], C030: ['CCNL Metalmeccanica Artigianato'], H05Y: ['CCNL Pubblici Esercizi', 'Contratto Turismo - Pubblici esercizi'], I100: ['CCNL Logistica, trasporto merci'], K511: ['CCNL Pulizie multiservizi'], H442: ['CCNL Studi professionali'] };
const COLONNE = { residuo: ['Residuo AP', 'Res. A.P.', 'Residuo anno prec.', 'Saldo A.P.'], maturato: ['Maturato', 'Maturate', 'Matur.', 'Spettanti'], goduto: ['Goduto', 'Godute', 'God.', 'Fruite'], saldo: ['Saldo', 'Residuo', 'Residue', 'Saldo attuale'] };
const TIPI = { ferie: ['Ferie', 'FERIE'], rol: ['ROL', 'R.O.L.', 'Permessi', 'Permessi ROL', 'P.A.R.'], exfest: ['Ex festività', 'EX FEST.', 'Ex Fes'] };

function busta() {
  const pezzi = [], S = (t, x, y, d) => { const w = t.length * 4.2; pezzi.push({ t, x: d ? x - w : x, y, w, h: 8, pag: 1 }); };
  const ccnl = uno(Object.keys(NOMI)), livello = uno(CONTRATTI[ccnl].paghe.ordine), perNome = caso(2) === 0;
  S('AZIENDA INVENTATA SRL', 30, 800); S('Periodo di paga ottobre 2026', 330, 800);
  if (!perNome) S(uno(['CNEL ', 'CCNL ', 'Cod. contratto CNEL ']) + ccnl, 30, 780); else { const t = uno(NOMI[ccnl]), m = t.match(/^(CCNL|C\.C\.N\.L\.|Contratto:?) (.*)$/), k = caso(3); if (k === 0) S(t, 30, 780); else if (k === 1) { S(m[1], 30, 780); S(m[2], 110, 780); } else { S(m[1], 30, 790); S(m[2], 30, 779); } }
  if (caso(2)) S(uno(['Livello ', 'Liv. ', 'Livello: ', 'Inquadramento: ']) + livello, 330, 780); else { S(uno(['LIVELLO', 'Inquadramento', 'Liv.', 'Livello inquadramento']), 330, 785); S(livello, 332, 774); }
  const pezziPaga = [['Paga base', 1300 + caso(50000) / 100], ['Contingenza', 500 + caso(3000) / 100], ['Superminimo', caso(2) ? 100 : 0]].filter(x => x[1]), paga = c2(pezziPaga.reduce((t, x) => t + x[1], 0));
  if (caso(2)) { pezziPaga.forEach(([t, n], i) => { S(t, 40 + i * 120, 750); S(it(n), 110 + i * 120, 739, 1); }); S('TOTALE', 420, 750); S(it(paga), 460, 739, 1); }
  S('Descrizione', 60, 700); S('Trattenute', 460, 700, 1); S('Competenze', 540, 700, 1); S('Retribuzione ordinaria', 60, 686); S(it(paga), 540, 686, 1); const ivs = c2(paga * 0.0919); S('Contributi IVS', 60, 674); S(it(ivs), 460, 674, 1);
  S('TOTALE COMPETENZE', 330, 640); S(it(paga), 545, 640, 1); S('TOTALE TRATTENUTE', 330, 626); S(it(ivs), 545, 626, 1); S('NETTO IN BUSTA', 330, 612); S(it(c2(paga - ivs)), 545, 612, 1);
  // la tabella delle ferie
  const tipi = ['ferie', ...(caso(3) ? ['rol'] : []), ...(caso(2) ? ['exfest'] : [])], ore = caso(2) === 0, forma = caso(3), conAP = caso(3) > 0, cifre = uno([2, 3, 5]), cols = [...(conAP ? ['residuo'] : []), 'maturato', 'goduto', ...(conAP && caso(4) === 0 ? [] : ['saldo'])];
  const v = Object.fromEntries(tipi.map(t => { const r = conAP ? caso(40) : 0, m = 20 + caso(120), g = caso(r + m); return [t, { residuo: r, maturato: m, goduto: g, saldo: r + m - g }]; })), nome = Object.fromEntries(tipi.map(t => [t, uno(TIPI[t])])), y = 570, testa = uno(ore ? ['RATEI (ORE)', 'Ore'] : ['RATEI', 'Contatori']);
  if (forma === 0) { S(testa, 40, y); cols.forEach((k, i) => S(uno(COLONNE[k]), 170 + i * 80, y, 1)); tipi.forEach((t, j) => { S(nome[t], 40, y - 12 - j * 12); cols.forEach((k, i) => { if (v[t][k] || caso(2)) S(it(v[t][k], cifre), 170 + i * 80, y - 12 - j * 12, 1); }); }); }
  else if (forma === 1) { S(testa, 40, y); tipi.forEach((t, i) => S(nome[t], 200 + i * 100, y, 1)); cols.forEach((k, j) => { S(uno(COLONNE[k]), 40, y - 12 - j * 12); tipi.forEach((t, i) => S(it(v[t][k], cifre), 200 + i * 100, y - 12 - j * 12, 1)); }); }
  else { const w = { maturato: 'maturate', goduto: 'godute', saldo: 'residue' }; Object.keys(w).forEach((k, i) => { S('Ferie ' + w[k], 40 + i * 110, y); S(it(v.ferie[k], cifre), 100 + i * 110, y - 11, 1); }); }
  return { pezzi, ccnl, livello, perNome, paga, ferie: v.ferie.saldo, forma };
}
test('500 buste inventate: contratto, livello, paga fissa e ferie', () => {
  const N = 500, bene = { ccnl: 0, livello: 0, paga: 0, ferie: 0 }, sbagliati = { ccnl: 0, livello: 0, paga: 0, ferie: 0 }, male = {};
  for (let i = 0; i < N; i++) {
    const b = busta(), s = leggi(b.pezzi), ho = { ccnl: s.ccnl, livello: s.livello, paga: ralDaBusta(s)?.mese ?? null, ferie: s.ratei.find(x => x.id === 'ferie')?.saldo ?? null };
    for (const k of Object.keys(bene)) if (ho[k] === b[k] || Math.abs(ho[k] - b[k]) < 0.02 && ho[k] !== null) bene[k]++; else { if (ho[k] !== null) sbagliati[k]++; const q = `${k} forma ${b.forma} ${b.perNome ? b.ccnl : ''} ${ho[k]}/${b[k]}`; male[q] = (male[q] || 0) + 1; }
    assert.equal(s.daNome, b.perNome && !!s.ccnl);
  }
  if (process.env.VEDI) console.log(bene, sbagliati, male);
  for (const k of Object.keys(bene)) { assert.ok(bene[k] / N >= 0.97, `${k}: ${bene[k]} su ${N}`); assert.ok(sbagliati[k] / N <= 0.01, `${k} sbagliati: ${sbagliati[k]}`); }
});

test('quello che manca si scrive, e tutti i conti lo usano', () => {
  const s = { ccnl: null, daNome: false, livello: null, livelloPer: { H011: '4' }, mese: null, anno: null, mensile: null, ore: false, voci: [{ id: null, comp: 0, tratt: 150 }], campi: {}, ratei: [], dedotti: [] };
  assert.deepEqual(datiCheContano(s).filter(d => d.ho), []); assert.equal(datiCheContano(s).length, 9);
  scrivi(s, 'mese', { mese: 10, anno: 2026 }); scrivi(s, 'netto', 1350); scrivi(s, 'lordo', 1700); scrivi(s, 'contributi', 150); scrivi(s, 'tasse', 200); scrivi(s, 'contratto', 'H011');
  assert.equal(s.livello, '4', 'il livello letto prima torna quando si sceglie il contratto');
  scrivi(s, 'paga', 1700); scrivi(s, 'ferie', { ore: 96, eranoOre: true });
  assert.deepEqual(s.voci, [{ id: 'ivs', comp: 0, tratt: 150 }, { id: 'irpef', comp: 0, tratt: 200 }]); assert.equal(ralDaBusta(s).ral, 1700 * 14);
  const d = datiCheContano(s); assert.ok(d.every(x => x.ho)); assert.equal(d.at(-1).testo, '12 giorni'); assert.ok(!controlla(s).some(x => x.id.startsWith('rateo')));
  scrivi(s, 'contratto', 'J241'); assert.equal(s.livello, null); assert.equal(datiCheContano(s).length, 8, 'niente livello se non abbiamo la scala');
});
test('ferie: se i numeri non tornano fra loro, meglio chiedere', async () => {
  const { contatore } = await import('../src/ratei.js');
  assert.deepEqual(contatore('ferie', { residuo: 10, maturato: 20, goduto: 5, saldo: 25 }), { id: 'ferie', residuo: 10, maturato: 20, goduto: 5, saldo: 25 });
  assert.equal(contatore('ferie', { residuo: 10, maturato: 20, goduto: 5, saldo: 40 }), null); assert.equal(contatore('ferie', { maturato: 20, goduto: 5 }), null); assert.equal(contatore('ferie', { maturato: 20, goduto: 5, saldo: 10 }), null);
});
test('contratto dal nome: quelli simili ma diversi restano fuori', async () => {
  const { daNome } = await import('../src/nomi-contratti.js');
  for (const [t, k] of [['commercio confesercenti', null], ['alimentari artigianato', null], ['metalmeccanica artigianato', 'C030'], ['metalmeccanici piccola industria confapi', 'C018'], ['mario rossi', null], ['turismo pubblici esercizi', 'H05Y']]) assert.equal(daNome(t), k, t);
});
