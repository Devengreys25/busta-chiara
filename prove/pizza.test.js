import test from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPI } from '../src/copia.js';
import { GUSTI, fette, stacca } from '../src/pizza.js';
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
