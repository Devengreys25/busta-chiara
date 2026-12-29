import test from 'node:test';
import assert from 'node:assert/strict';
import { ralDalNetto } from '../src/facile.js';
import { anno } from '../src/simula.js';

test('dal netto di un mese al lordo annuo, e ritorno', () => {
  for (const ral of [12000, 18000, 24000, 30000, 38000, 55000]) for (const m of [13, 14]) {
    const netto = anno({ ral, mensilita: m }).mese, trovata = ralDalNetto(netto, m);
    assert.ok(Math.abs(anno({ ral: trovata, mensilita: m }).mese - netto) < 15, `${ral} ${m}: ${trovata}`);
  }
});
