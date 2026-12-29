import test from 'node:test';
import assert from 'node:assert/strict';
import { anno, daLivello, futuro, tabella } from '../src/simula.js';
const vicino = (a, b, t = 0.2) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test('le buste sommate fanno il netto dell\'anno, a ogni reddito', () => {
  for (let ral = 4000; ral <= 120000; ral += 500) for (const mensilita of [12, 13, 14]) for (const apprendista of [false, true]) {
    const o = anno({ ral, mensilita, apprendista });
    vicino(o.mese * 12 + o.extra * (mensilita - 12), o.netto);
    vicino(o.ral - o.contributi - o.irpef + o.bonus, o.netto, 0.05);
    assert.ok(o.extra <= o.mese + 0.01 && o.mese > 0, `ral ${ral}: la tredicesima non supera un mese normale`);
  }
});
test('quarto livello, contato a mano', () => {
  const o = daLivello({ ccnl: 'H011', livello: '4', quando: '2026-12-29' }).oggi;
  // 25.433,52 − 2.337,34 = 23.096,18; IRPEF 5.312,12 − 2.358,89 − 1.000 = 1.953,23
  vicino(o.ral, 25433.52); vicino(o.contributi, 2337.34); vicino(o.irpef, 1953.23); vicino(o.netto, 21142.95); vicino(o.mese, 1550.2);
});
test('scatti: ogni tre anni, mai più di dieci', () => {
  const n = anni => daLivello({ ccnl: 'H011', livello: '4', anni, quando: '2026-12-29' });
  assert.deepEqual([0, 2, 3, 5, 6, 29, 30, 35].map(a => n(a).scatti), [0, 0, 1, 1, 2, 9, 10, 10]);
  assert.equal(n(2).casi.find(c => c.id === 'scatto').fra, 1); assert.ok(!n(30).casi.some(c => c.id === 'scatto'));
  vicino(n(3).oggi.lordoMese, 1816.68 + 20.66);
});
test('cambio di livello: gli scatti presi restano al vecchio importo; sopra il Quadro non c\'è niente', () => {
  const su = daLivello({ ccnl: 'H011', livello: '4', anni: 6, quando: '2026-12-29' }).casi.find(c => c.id === 'livello');
  assert.equal(su.livello, '3'); vicino(su.lordoMese, 2022.31 + 2 * 20.66);
  assert.ok(!daLivello({ ccnl: 'H011', livello: 'Q', quando: '2026-12-29' }).casi.some(c => c.id === 'livello'));
});
test('autostrade: totale di tabella, scatti ogni due anni, aumento di gennaio', () => {
  const n = daLivello({ ccnl: 'I192', livello: 'B1', anni: 2, quando: '2026-12-29' });
  vicino(n.minimo, 2832.00, 0.01); assert.equal(n.scatti, 1); vicino(n.oggi.lordoMese, 2832 + 28.59, 0.02);
  vicino(n.casi.find(c => c.id === 'aumento').lordoMese - n.oggi.lordoMese, 74.22, 0.02); assert.equal(n.casi.find(c => c.id === 'livello').livello, 'B1 plus');
  assert.equal(daLivello({ ccnl: 'I192', livello: 'D', anni: 35, quando: '2026-12-29' }).scatti, 9);
});
test('i prossimi dieci anni: aumenti firmati, poi solo scatti', () => {
  const f = futuro({ ccnl: 'I192', livello: 'B1', anni: 2, quando: '2026-12-29' });
  assert.deepEqual(f.slice(0, 4).map(x => x.data), ['2026-12-29', '2027-01-01', '2027-08-01', '2028-01-01']);
  assert.equal(f[4].data, '2028-12-01'); assert.deepEqual(f[4].motivi, ['scatto numero 2']);
  vicino(f[0].valore, daLivello({ ccnl: 'I192', livello: 'B1', anni: 2, quando: '2026-12-29' }).oggi.mese, 0.01);
  assert.ok(f.every((x, i) => !i || x.lordo > f[i - 1].lordo)); assert.equal(f.at(-1).scatti, 6);
});
test('la tabella giusta per la data', () => {
  assert.equal(tabella('H011', '2027-01-31').dal, '2026-11-01'); assert.equal(tabella('H011', '2027-02-01').dal, '2027-02-01');
  assert.ok(!daLivello({ ccnl: 'H011', livello: '4', quando: '2027-03-01' }).casi.some(c => c.id === 'aumento'));
});
test('i 65 euro in più fra 25.000 e 35.000 di reddito', () => {
  // 30.000 − 2.757 = 27.243; IRPEF 6.265,89 − 1.979,29 − 65 − 1.000 = 3.221,60
  const o = anno({ ral: 30000 }); vicino(o.irpef, 3221.6, 0.02); vicino(o.netto, 24021.4, 0.02);
});
