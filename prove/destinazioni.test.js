import test from 'node:test';
import assert from 'node:assert/strict';
import { INPS, TASSE, contoPensione, ripartisci, spesaInps } from '../src/destinazioni.js';

test('le dodici voci del prospetto sommano a 99,9', () => {
  assert.equal(TASSE.length, 12); assert.equal(Math.round(TASSE.reduce((t, x) => t + x[1], 0) * 10) / 10, 99.9);
  assert.equal(ripartisci(300)[1].euro, 48);
});
test('INPS 2025: i gruppi danno il totale del rendiconto', () => {
  assert.equal(INPS.reduce((t, x) => t + x[1], 0), 425614); assert.equal(Math.round(spesaInps()[0].su100), 76);
});
test('il conto della pensione: 33% per tutti, 9,19% dal dipendente, 5,84% dall\'apprendista', () => {
  assert.deepEqual(contoPensione(1000), { conto: 330, tu: 91.9, altri: 238.1, annua: 18.2, tue33: 9 });
  assert.equal(contoPensione(1000, true).tu, 58.4); assert.equal(contoPensione(1000, true).conto, 330);
});
