import test from 'node:test';
import assert from 'node:assert/strict';
import { PIVA, daDipendente, daPartitaIva, detrazioneAutonomo, differenza, pareggio } from '../src/partita-iva.js';
const vicino = (a, b, t = 0.02) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test('forfettario contato a mano', () => {
  // 50.000 × 78% = 39.000; INPS 26,07% = 10.167,30; (39.000 − 10.167,30) × 15% = 4.324,91
  const x = daPartitaIva({ fatturato: 50000 }); vicino(x.inps, 10167.30); vicino(x.tasse, 4324.91); vicino(x.netto, 35507.80);
  vicino(daPartitaIva({ fatturato: 50000, nuova: true }).tasse, 1441.64); vicino(daPartitaIva({ fatturato: 50000, spese: 1500 }).netto, 34007.80);
});
test('ordinario contato a mano', () => {
  // 50.000 − 2.000 = 48.000; INPS 12.513,60; imponibile 35.486,40; IRPEF 6.440 + 2.470,51 − 329,85 = 8.580,66
  const x = daPartitaIva({ fatturato: 50000, spese: 2000, ordinario: true }); vicino(x.inps, 12513.60); vicino(x.tasse, 8580.66); vicino(x.netto, 26905.74);
});
test('oltre il limite niente forfettario; oltre il massimale niente INPS in più', () => {
  assert.equal(daPartitaIva({ fatturato: PIVA.limite }).regime, 'forfettario'); assert.equal(daPartitaIva({ fatturato: PIVA.limite + 1 }).regime, 'ordinario');
  assert.equal(daPartitaIva({ fatturato: 200000 }).inps, daPartitaIva({ fatturato: 300000 }).inps);
});
test('detrazione da autonomo', () => { assert.equal(detrazioneAutonomo(5000), 1265); vicino(detrazioneAutonomo(28000), 500); vicino(detrazioneAutonomo(39000), 250); assert.equal(detrazioneAutonomo(60000), 0); });
test('il pareggio pareggia, a ogni reddito e in ogni caso', () => {
  for (let ral = 8000; ral <= 150000; ral += 3500) for (const ordinario of [false, true]) for (const nuova of [false, true]) {
    const opz = { spese: 1500, ordinario, nuova, locali: ral * 0.015 }, p = pareggio({ ral, ...opz }), d = f => differenza(p.dip, daPartitaIva({ ...opz, fatturato: f }));
    assert.ok(p.tasca < p.conTfr && p.conTfr <= p.tutto, `ordine a ${ral}`);
    const t = d(p.tasca).tasca, u = d(p.tutto).tutto; assert.ok(t >= -0.01 && t < 2, `tasca ${ral}: ${t}`); assert.ok(u >= -0.01 && u < 2, `tutto ${ral}: ${u}`);
  }
});
test('dipendente: TFR e pensione', () => { const d = daDipendente({ ral: 27000 }); vicino(d.tfr, (2000 - 135) * 0.77); vicino(d.pensione, 8910);
  // 42.000: quota 2.901,11, riferimento 34.813,33, IRPEF 8.688,40, cioè 24,96%
  vicino(daDipendente({ ral: 42000 }).tfr, 2177.08); });
