import test from 'node:test';
import assert from 'node:assert/strict';
import { fraQuanto, ralDaBusta } from '../src/stipendio.js';
import { anno, daLivello } from '../src/simula.js';
const vicino = (a, b, t = 0.02) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const busta = (voci, x = {}) => ({ ccnl: 'H011', ore: false, campi: {}, voci: voci.map(([id, comp, y]) => ({ id, comp, tratt: 0, ...y })), ...x });

test('la RAL dalla busta, tre strade', () => {
  assert.deepEqual(ralDaBusta(busta([['paga', 1800], ['scatti', 40], ['straordinario', 300]])), { ral: 25760, mese: 1840, mensilita: 14, modo: 'mese', certe: true });
  const o = ralDaBusta(busta([['paga', 1200, { ore: 80, base: 15 }]], { ccnl: 'I192', ore: true })); assert.equal(o.modo, 'ore'); vicino(o.mese, 2600); vicino(o.ral, 36400);
  const l = ralDaBusta(busta([], { ccnl: null, campi: { impPrev: 2000 } })); assert.equal(l.ral, 26000); assert.equal(l.modo, 'lordo'); assert.equal(l.certe, false);
  assert.equal(ralDaBusta(busta([], { campi: {} })), null); assert.equal(ralDaBusta(null), null);
});
test('ferie: si sommano se tolte dalla paga, non se è un giro contabile', () => {
  assert.equal(ralDaBusta(busta([['paga', 1500], ['ferie', 300]])).mese, 1800);
  assert.equal(ralDaBusta(busta([['paga', 1800], ['ferie', 300], ['assenzepagate', 0, { tratt: 300 }]])).mese, 1800);
});
test('fra qualche anno: coincide con il simulatore, e il superminimo resta', () => {
  const q = '2026-12-01', x = { ccnl: 'H011', livello: '4', quando: q };
  const base = { ...x, ral: 1816.68 * 14 }; vicino(fraQuanto({ ...base, mesi: 0 }).piu, 0); vicino(fraQuanto({ ...base, mesi: 0 }).mese, daLivello(x).oggi.mese);
  const tre = fraQuanto({ ...base, mesi: 36 }); assert.equal(tre.scatti, 1); assert.equal(tre.aumenti, 1); vicino(tre.lordo, 40 + 20.66); vicino(tre.ral, (1816.68 + 60.66) * 14);
  const ricco = fraQuanto({ ...base, ral: 2100 * 14, mesi: 36 }); vicino(ricco.ral, 2160.66 * 14); vicino(ricco.mese, anno({ ral: 2160.66 * 14, mensilita: 14 }).mese);
  const su = fraQuanto({ ...base, nuovo: '3', anni: 3, mesi: 0 }); vicino(su.lordo, 2022.31 - 1816.68); assert.equal(su.scatti, 0); assert.equal(su.livello, true);
  assert.equal(fraQuanto({ ...base, anni: 2, mesi: 12 }).scatti, 1); assert.equal(fraQuanto({ ...base, anni: 30, mesi: 120 }).scatti, 0, 'mai più di dieci');
});
test('scatti sconosciuti: lo dice', () => { const t = fraQuanto({ ral: 1545.21 * 13.5, ccnl: 'T151', livello: 'C1', mesi: 60, quando: '2026-12-01' }); assert.equal(t.sa, false); vicino(t.piu, 0); });
