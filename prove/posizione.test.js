import test from 'node:test';
import assert from 'node:assert/strict';
import { fascia, oraria, posizione } from '../src/posizione.js';
test('la fascia di età cambia al compleanno giusto', () => assert.deepEqual([15, 29, 30, 49, 50, 80].map(fascia), [0, 0, 1, 1, 2, 2]));
test('il part-time non fa sembrare più bassa la paga oraria', () => assert.equal(oraria(24000, 40), oraria(12000, 20)));
test('confronto contato a mano', () => {
  const p = posizione({ ral: 27500, eta: 25, qualifica: 'impiegato' }); // 27.500 / 2.080 = 13,221; 11,70 × 1,13 = 13,221
  assert.ok(Math.abs(p.scarto) < 0.05); assert.equal(p.zona, 'mezzo');
  assert.equal(posizione({ ral: 15000, eta: 25, qualifica: 'operaio' }).zona, 'basso'); assert.equal(posizione({ ral: 80000, eta: 45, qualifica: 'impiegato' }).zona, 'alto');
});
