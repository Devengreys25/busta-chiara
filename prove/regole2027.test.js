import test from 'node:test';
import assert from 'node:assert/strict';
import { controlla } from '../src/controlli.js';
import { spettaUnder30, valoreUnder30 } from '../src/novita.js';
import { annoOfferta, bustaDaOfferta } from '../src/offerta.js';
import { REGOLE, annoRegole, irpefAnno, irpefLordaMese, senzaTasse } from '../src/regole.js';
import { conguaglio } from '../src/strumenti.js';

const vicino = (a, b, t = 1) => assert.ok(Math.abs(a - b) <= t, `${a} invece di ${b}`);
const R = REGOLE[2027];

test('2027: il 33% arriva a 55.000 €, il resto è come nel 2026', () => {
  vicino(irpefAnno(REGOLE[2026], 55000) - irpefAnno(R, 55000), 500); vicino(irpefAnno(R, 50000), irpefAnno(REGOLE[2026], 50000));
  for (const r of [9000, 14000, 22000, 34000, 45000]) for (const f of ['detrazioneLavoro', 'ulterioreDetrazione', 'quotaSommaEsente']) assert.equal(R[f](r), REGOLE[2026][f](r));
});
test('gli anni: quello di oggi se c\'è, altrimenti il più vicino conosciuto', () => {
  assert.equal(annoRegole(new Date(2026, 11, 31)), 2026); assert.equal(annoRegole(new Date(2027, 0, 1)), 2027); assert.equal(annoRegole(new Date(2031, 0, 1)), 2027); assert.equal(annoRegole(new Date(2020, 0, 1)), 2026);
  assert.equal(annoOfferta(new Date(2026, 10, 30)), 2026); assert.equal(annoOfferta(new Date(2026, 11, 31)), 2027);
});
test('under 30: il risparmio pubblicato da PMI.it, reddito per reddito', () => {
  for (const [r, atteso] of [[15000, 1035], [20000, 1380], [25000, 1725], [28000, 1932], [30000, 2270], [35000, 3115], [40000, 3960]]) vicino(irpefAnno(R, r) - irpefAnno(R, r - senzaTasse(R, r)), atteso);
  assert.equal(senzaTasse(R, 60000), 12000); assert.equal(senzaTasse(REGOLE[2026], 20000), 0);
  const v = valoreUnder30({ ral: 25000 / (1 - 0.0919) }); vicino(v.anno, 1725, 2); assert.ok(v.mese > 120 && v.mese < 144);
});
test('under 30: a chi spetta', () => {
  assert.equal(spettaUnder30({ quando: 'ora', eta: 'si', tipo: 'fisso' }).esito, 'si'); assert.equal(spettaUnder30({ quando: 'mai', eta: 'si', tipo: 'fisso' }).esito, 'futuro');
  assert.equal(spettaUnder30({ quando: 'prima', eta: 'si', tipo: 'fisso' }).esito, 'no'); assert.equal(spettaUnder30({ quando: 'ora', eta: 'no', tipo: 'fisso' }).esito, 'no');
  for (const tipo of ['apprendista', 'trasformato']) assert.equal(spettaUnder30({ quando: 'ora', eta: 'si', tipo }).esito, 'dubbio');
});
test('crea la pizza: lo sconto solo sul fisso e solo dal 2027, e la busta quadra', () => {
  const d = { ccnl: 'H011', livello: '4', modo: 'ral', cifra: 26000, quando: '2027-01-10' };
  const con = bustaDaOfferta({ ...d, giovane: true, regole: 2027 }), senza = bustaDaOfferta({ ...d, regole: 2027 });
  assert.ok(con.sconto > 100 && Math.abs(con.s.campi.netto - senza.s.campi.netto - con.sconto) < 0.05); assert.equal(con.s.anno, 2027);
  assert.equal(bustaDaOfferta({ ...d, giovane: true, regole: 2026 }).sconto, 0); assert.equal(bustaDaOfferta({ ...d, tipo: 'apprendista', giovane: true, regole: 2027 }).sconto, 0);
  const netto = bustaDaOfferta({ ...d, modo: 'netto', cifra: 1700, giovane: true, regole: 2027 }); vicino(netto.s.campi.netto, 1700);
});

// Una busta di marzo 2027 da 2.000 € per 13 mensilità, scritta in tre modi.
const c2 = n => Math.round(n * 100) / 100;
function busta({ prev = 2000, modo = 'normale' } = {}) {
  const ivs = c2(prev * 0.0919), intero = c2(prev - ivs), meno = c2(intero * 0.7), impFisc = modo === 'cifra' ? meno : intero, lorda = c2(irpefLordaMese(R, modo === 'normale' ? intero : meno)), r = intero * 13, det = c2(R.detrazioneLavoro(r) * 31 / 365), ult = c2(R.ulterioreDetrazione(r) * 31 / 365), netta = c2(Math.max(0, lorda - det - ult));
  return { mese: 3, anno: 2027, ccnl: null, livello: null, scritto: null, aParte: null, finora: null, ratei: [], ore: false, fuori: [], dedotti: [], voci: [{ id: 'paga', comp: prev, tratt: 0 }, { id: 'ivs', comp: 0, tratt: ivs, base: prev }, { id: 'irpef', comp: 0, tratt: netta }], campi: { totComp: prev, totTratt: c2(ivs + netta), netto: c2(prev - ivs - netta), impPrev: prev, impFisc, irpefLorda: lorda, detrLav: det, ultDetr: ult, irpefNetta: netta } };
}
for (const modo of ['normale', 'lorda', 'cifra']) test(`controlli 2027, ${modo}: niente falsi allarmi`, () => {
  const out = controlla(busta({ modo })); assert.deepEqual(out.filter(x => x.stato === 'chiedi').map(x => x.id), []);
  if (modo !== 'normale') assert.ok(out.some(x => /70%/.test(x.testo ?? JSON.stringify(x))));
});
test('controlli 2027: la soglia INPS nuova non c\'è, quindi vicino alla vecchia non si chiede niente', () => {
  const chiede = prev => controlla(busta({ prev })).some(x => x.id === 'ivs1');
  assert.equal(chiede(4800), false); assert.equal(chiede(6000), true);
});
test('conguaglio con le regole dell\'anno delle buste', () => {
  const d = { imponibile: 56000, irpef: 15000, mesi: 12 }; vicino(conguaglio({ ...d, regole: 2027 }).saldo - conguaglio({ ...d, regole: 2026 }).saldo, 500);
});
