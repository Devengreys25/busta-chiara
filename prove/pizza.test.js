import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPI } from '../src/copia.js';
import { VOCI } from '../src/voci.js';
import { GUSTI, fette, pizzaDelMese, stacca } from '../src/pizza.js';
const P = (...x) => x.map(([id, su100]) => ({ id, su100 }));

test('ogni fetta è larga quanto la sua percentuale, e insieme fanno una pizza', () => {
  const f = fette(P(['netto', 67], ['contributi', 9], ['irpef', 21], ['addizionali', 3]));
  assert.ok(Math.abs(f.reduce((t, x) => t + x.largo, 0) - 360) < 1e-6);
  for (const x of f) assert.ok(Math.abs(x.largo - x.su100 * 3.6) < 1e-6, x.id);
  assert.ok(Math.abs(f.at(-1).medio % 360 - 180) < 1e-6, 'la tua fetta sta in basso'); assert.deepEqual(stacca(f.at(-1)), [0, 0]);
});
test('casi strani: una fetta sola, fette sottilissime, niente netto', () => {
  for (const p of [P(['netto', 100]), P(['netto', 97], ['contributi', 1], ['irpef', 1], ['altre', 1]), P(['irpef', 60], ['ignote', 40])]) for (const f of fette(p)) for (const s of f.forme) { assert.match(s.d, /^M[-\d. MLAQCZa0]+$/i); assert.ok(!/NaN|undefined/.test(s.d)); }
  assert.deepEqual(fette([]), []);
});
test('stessi dati, stessa pizza; e ogni gruppo ha un gusto', () => {
  const p = P(['netto', 75], ['irpef', 25]); assert.deepEqual(fette(p), fette(p)); assert.deepEqual(Object.keys(GUSTI).sort(), Object.keys(GRUPPI).sort());
});
test('la pizza del mese, e quando non si scherza', () => {
  const t = (...ids) => pizzaDelMese(ids.map(id => ({ id })))?.nome;
  assert.equal(t('paga', 'irpef'), 'Margherita'); assert.equal(t('paga', 'smart', 'ferie'), 'Da asporto'); assert.equal(t('paga', 'straordinario'), 'Doppia mozzarella'); assert.equal(t('paga', 'tredicesima', 'straordinario'), 'Con il bordo ripieno');
  for (const id of ['malattia', 'congedo', 'permessi104', 'pignoramento']) assert.equal(t('paga', id, 'straordinario'), undefined, id);
  assert.equal(pizzaDelMese([]), null);
  for (const id of ['tredicesima', 'quattordicesima', 'premio', 'smart', 'straordinario', 'maggiorazioni', 'ferie', 'malattia', 'congedo', 'permessi104', 'pignoramento']) assert.ok(VOCI.some(v => v.id === id), id);
});
test('la tua parte è già tagliata in spicchi uguali, le altre fette restano intere', () => {
  const croste = p => fette(p).map(f => [f.id, f.forme.filter(s => s.c === '#c47a33').length]);
  assert.deepEqual(croste(P(['netto', 75], ['contributi', 9], ['irpef', 16])), [['contributi', 1], ['irpef', 1], ['netto', 6]]); assert.deepEqual(croste(P(['netto', 100])), [['netto', 1]]); assert.deepEqual(croste(P(['netto', 10], ['irpef', 90])), [['irpef', 1], ['netto', 1]]);
});
